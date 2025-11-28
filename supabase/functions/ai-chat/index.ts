import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

interface ChatRequest {
  message: string;
  userId: string;
}

interface Intent {
  type: string;
  confidence: number;
  parameters: Record<string, any>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const { message, userId }: ChatRequest = await req.json();

    if (!message || !userId) {
      return new Response(
        JSON.stringify({ error: "Message and userId are required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      SUPABASE_URL!,
      SUPABASE_SERVICE_ROLE_KEY!
    );

    // Get user profile for context
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", userId)
      .maybeSingle();

    // Get wallet balance
    const { data: wallet } = await supabase
      .from("wallet")
      .select("balance")
      .eq("user_id", userId)
      .maybeSingle();

    // Get recent transactions for profit calculation
    const { data: recentTransactions } = await supabase
      .from("transactions")
      .select("amount, fee, type, created_at")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(10);

    // Build context for AI
    const context = {
      userName: profile?.full_name || "User",
      walletBalance: wallet?.balance || 0,
      recentTransactions: recentTransactions || [],
    };

    // Call OpenAI API
    const systemPrompt = `You are a helpful VTU (Virtual Top-Up) assistant for ZapNG, Nigeria's smartest VTU platform. 
You speak both English and Nigerian Pidgin fluently. Be friendly, concise, and helpful.

User Context:
- Name: ${context.userName}
- Wallet Balance: ₦${context.walletBalance.toLocaleString()}
- Recent Transactions: ${context.recentTransactions.length} transactions

You can help with:
1. Buying airtime/data (e.g., "Give me 2GB Airtel", "Buy 500 naira MTN airtime")
2. Funding wallet (e.g., "Fund wallet 50k Paystack", "Add money to my wallet")
3. Checking profit/balance (e.g., "Check my profit today", "How much I don make?")
4. General VTU questions

When user wants to buy something, extract:
- Network (MTN, Airtel, Glo, 9mobile)
- Amount or data plan
- Phone number (if provided)

When user wants to fund wallet, extract:
- Amount
- Payment method (Paystack, Monnify, Flutterwave)

Respond in the same language/style as the user. If they use Pidgin, respond in Pidgin.`;

    const openaiResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      }
    );

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.statusText}`);
    }

    const openaiData = await openaiResponse.json();
    const aiResponse = openaiData.choices[0].message.content;

    // Parse intent from the message
    const intent = parseIntent(message);

    // Save chat history
    await supabase.from("chat_history").insert({
      user_id: userId,
      message,
      response: aiResponse,
      intent: intent.type,
      action_taken: intent.parameters,
    });

    return new Response(
      JSON.stringify({
        success: true,
        response: aiResponse,
        intent,
        context: {
          walletBalance: context.walletBalance,
        },
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("AI Chat error:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to process chat message",
        details: error.message,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});

function parseIntent(message: string): Intent {
  const lowerMessage = message.toLowerCase();

  // Buy data intent
  if (
    lowerMessage.includes("data") ||
    lowerMessage.includes("gb") ||
    lowerMessage.includes("mb")
  ) {
    const networks = ["mtn", "airtel", "glo", "9mobile"];
    const network = networks.find((n) => lowerMessage.includes(n));

    // Extract data amount (e.g., "2GB", "500MB")
    const dataMatch = lowerMessage.match(/(\d+)\s*(gb|mb)/i);
    const dataAmount = dataMatch ? `${dataMatch[1]}${dataMatch[2].toUpperCase()}` : null;

    return {
      type: "buy_data",
      confidence: 0.9,
      parameters: {
        network: network || null,
        dataAmount,
      },
    };
  }

  // Buy airtime intent
  if (
    lowerMessage.includes("airtime") ||
    lowerMessage.includes("recharge") ||
    lowerMessage.includes("credit")
  ) {
    const networks = ["mtn", "airtel", "glo", "9mobile"];
    const network = networks.find((n) => lowerMessage.includes(n));

    // Extract amount
    const amountMatch = lowerMessage.match(/(\d+)\s*(naira|₦|k)?/i);
    const amount = amountMatch ? parseInt(amountMatch[1]) : null;

    return {
      type: "buy_airtime",
      confidence: 0.9,
      parameters: {
        network: network || null,
        amount,
      },
    };
  }

  // Fund wallet intent
  if (
    lowerMessage.includes("fund") ||
    lowerMessage.includes("add money") ||
    lowerMessage.includes("deposit") ||
    lowerMessage.includes("topup wallet")
  ) {
    const gateways = ["paystack", "monnify", "flutterwave", "squad"];
    const gateway = gateways.find((g) => lowerMessage.includes(g));

    // Extract amount
    const amountMatch = lowerMessage.match(/(\d+)\s*(k|naira|₦)?/i);
    let amount = amountMatch ? parseInt(amountMatch[1]) : null;
    if (amount && lowerMessage.includes("k")) {
      amount *= 1000;
    }

    return {
      type: "fund_wallet",
      confidence: 0.85,
      parameters: {
        amount,
        gateway: gateway || "paystack",
      },
    };
  }

  // Check profit intent
  if (
    lowerMessage.includes("profit") ||
    lowerMessage.includes("don make") ||
    lowerMessage.includes("earnings") ||
    lowerMessage.includes("how much")
  ) {
    return {
      type: "check_profit",
      confidence: 0.8,
      parameters: {},
    };
  }

  // Check balance intent
  if (
    lowerMessage.includes("balance") ||
    lowerMessage.includes("wallet") ||
    lowerMessage.includes("how much i get")
  ) {
    return {
      type: "check_balance",
      confidence: 0.9,
      parameters: {},
    };
  }

  // General question
  return {
    type: "general_question",
    confidence: 0.5,
    parameters: {},
  };
}

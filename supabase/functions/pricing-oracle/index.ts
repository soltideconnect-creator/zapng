import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

interface PriceData {
  network: string;
  product_type: string;
  product_name: string;
  price: number;
  cost_price: number | null;
}

interface PriceAlert {
  network: string;
  product_name: string;
  old_price: number;
  new_price: number;
  price_drop: number;
  percentage_drop: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const supabase = createClient(
      SUPABASE_URL!,
      SUPABASE_SERVICE_ROLE_KEY!
    );

    // Get current prices from data_plans table
    const { data: currentPlans, error: plansError } = await supabase
      .from("data_plans")
      .select("*")
      .eq("is_active", true);

    if (plansError) throw plansError;

    const priceAlerts: PriceAlert[] = [];

    // Check each plan against 7-day average
    for (const plan of currentPlans || []) {
      // Get 7-day average price
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data: historicalPrices } = await supabase
        .from("price_history")
        .select("price")
        .eq("network", plan.provider)
        .eq("product_name", plan.plan_name)
        .gte("created_at", sevenDaysAgo.toISOString())
        .order("created_at", { ascending: false });

      if (historicalPrices && historicalPrices.length > 0) {
        const avgPrice =
          historicalPrices.reduce((sum, p) => sum + Number(p.price), 0) /
          historicalPrices.length;

        const priceDrop = avgPrice - plan.price;

        // If price dropped by more than ₦50
        if (priceDrop > 50) {
          const percentageDrop = (priceDrop / avgPrice) * 100;

          priceAlerts.push({
            network: plan.provider,
            product_name: plan.plan_name,
            old_price: avgPrice,
            new_price: plan.price,
            price_drop: priceDrop,
            percentage_drop: percentageDrop,
          });
        }
      }

      // Save current price to history
      await supabase.from("price_history").insert({
        network: plan.provider,
        product_type: "data",
        product_name: plan.plan_name,
        price: plan.price,
        cost_price: null,
      });
    }

    // Create notifications for price drops
    if (priceAlerts.length > 0) {
      // Get all users to notify
      const { data: users } = await supabase
        .from("profiles")
        .select("id")
        .limit(1000);

      for (const alert of priceAlerts) {
        const notificationTitle = `💰 Price Drop Alert: ${alert.network} ${alert.product_name}`;
        const notificationMessage = `Great news! ${alert.product_name} on ${alert.network} dropped from ₦${alert.old_price.toFixed(0)} to ₦${alert.new_price.toFixed(0)} (₦${alert.price_drop.toFixed(0)} savings, ${alert.percentage_drop.toFixed(1)}% off)`;

        // Create notification for each user
        const notifications = (users || []).map((user) => ({
          user_id: user.id,
          notification_type: "price_drop",
          title: notificationTitle,
          message: notificationMessage,
          severity: "info" as const,
          metadata: {
            network: alert.network,
            product_name: alert.product_name,
            old_price: alert.old_price,
            new_price: alert.new_price,
            price_drop: alert.price_drop,
            percentage_drop: alert.percentage_drop,
          },
        }));

        // Batch insert notifications
        if (notifications.length > 0) {
          await supabase.from("ai_notifications").insert(notifications);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Pricing oracle executed successfully",
        priceAlerts,
        alertsCreated: priceAlerts.length,
        timestamp: new Date().toISOString(),
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Pricing oracle error:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to execute pricing oracle",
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

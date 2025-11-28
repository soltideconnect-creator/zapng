import { MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WhatsAppButton() {
  const whatsappNumber = '2348056973906'; // ZapNG Support Number
  const message = 'Hello ZapNG! I need help with...';
  const { toast } = useToast();
  
  const handleWhatsAppClick = async () => {
    const text = encodeURIComponent(message);
    
    // Detect if mobile device
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile) {
      // Mobile: Open WhatsApp app directly (this works!)
      window.location.href = `whatsapp://send?phone=${whatsappNumber}&text=${text}`;
    } else {
      // Desktop: Copy number to clipboard and show instructions
      try {
        await navigator.clipboard.writeText(`+${whatsappNumber}`);
        toast({
          title: '📱 WhatsApp Number Copied!',
          description: (
            <div className="space-y-2">
              <p className="font-semibold">+234 805 697 3906</p>
              <p className="text-sm">Open WhatsApp on your phone and paste this number to chat with us.</p>
            </div>
          ),
          duration: 8000,
        });
      } catch (error) {
        // Fallback if clipboard API fails
        toast({
          title: '📱 Contact Us on WhatsApp',
          description: (
            <div className="space-y-2">
              <p className="font-semibold">+234 805 697 3906</p>
              <p className="text-sm">Save this number and message us on WhatsApp from your phone.</p>
            </div>
          ),
          duration: 10000,
        });
      }
    }
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group"
      aria-label="Chat on WhatsApp"
      type="button"
    >
      <MessageCircle className="h-7 w-7" />
      <span className="absolute right-full mr-3 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
        Chat with us on WhatsApp
      </span>
    </button>
  );
}

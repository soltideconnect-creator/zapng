import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const whatsappNumber = '2348056973906'; // ZapNG Support Number
  const message = 'Hello ZapNG! I need help with...';
  
  const handleWhatsAppClick = () => {
    const text = encodeURIComponent(message);
    
    // Try multiple methods to ensure it works
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile) {
      // On mobile, use whatsapp:// protocol to open app directly
      window.location.href = `whatsapp://send?phone=${whatsappNumber}&text=${text}`;
    } else {
      // On desktop, use web.whatsapp.com directly
      const url = `https://web.whatsapp.com/send?phone=${whatsappNumber}&text=${text}`;
      
      // Create a temporary anchor element and click it
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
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

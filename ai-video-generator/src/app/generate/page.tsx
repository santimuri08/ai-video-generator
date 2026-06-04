import { Navbar } from "@/components/ui/Navbar";
import { ChatInterface } from "@/components/chat/ChatInterface";

export default function GeneratePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <ChatInterface />
    </div>
  );
}
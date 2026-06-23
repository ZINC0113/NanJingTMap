import { useChatStore } from '@/store/chatStore';
import { useAppStore } from '@/store/appStore';
import ChatThreadHeader from './ChatThreadHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

export default function ChatThread({ contactId }: { contactId: number }) {
  const userId = useAppStore((s) => s.userId) || 0;
  const contacts = useChatStore((s) => s.contacts);
  const messages = useChatStore((s) => s.messages[contactId] || []);
  const setActiveContact = useChatStore((s) => s.setActiveContact);
  const doSendMessage = useChatStore((s) => s.doSendMessage);

  const contact = contacts.find((c) => c.userId === contactId);
  const name = contact?.nickname || '用户';
  const avatar = contact?.avatar;

  const handleSend = (content: string) => {
    doSendMessage(contactId, content);
  };

  return (
    <div className="flex flex-col h-full">
      <ChatThreadHeader name={name} avatar={avatar} onBack={() => setActiveContact(null)} />
      <MessageList messages={messages} userId={userId} />
      <MessageInput onSend={handleSend} />
    </div>
  );
}

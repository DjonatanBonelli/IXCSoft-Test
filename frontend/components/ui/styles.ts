
export const authCard =
  "bg-white rounded-[40px] shadow-xl overflow-hidden w-full max-w-[450px] flex flex-col";

export const authInput =
  "w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all";

export const authButton =
  "w-full py-3 rounded-full font-bold text-gray-900 border-2 border-gray-900 hover:bg-gray-900 hover:text-white transition-all flex items-center justify-center gap-2 mt-4";

export const footerLink = 
  "w-full py-6 bg-[#f3f0ff] text-center text-sm font-bold text-purple-900 hover:bg-[#e9e4ff] transition-colors uppercase border-t border-gray-100";

export const chatContainer = 
"bg-white rounded-[40px] shadow-2xl overflow-hidden w-full max-w-6xl h-[85vh] flex flex-row border border-white/20";

export const chatSidebar =
  "w-96 border-r border-gray-200 flex flex-col bg-white overflow-hidden";

export const chatMain =
  'flex-1 flex flex-col bg-white overflow-hidden';

export const messageBubbleOwn = 
"max-w-[70%] p-3 rounded-[20px] rounded-tr-none bg-[#1e5ae6] text-white text-sm shadow-sm";

export const messageBubbleOther = 
"max-w-[70%] p-3 rounded-[20px] rounded-tl-none bg-[#f3f4f6] text-gray-800 text-sm shadow-sm";

export const chatInputArea =
  "p-6 border-t border-gray-200 bg-white flex items-center gap-3";

export const chatInput =
  "flex-1 p-4 bg-white border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-purple-400 outline-none text-gray-700";

export const chatStyles = {
  container: 'flex flex-col h-screen overflow-hidden p-20',
  header: 'flex justify-between items-center p-3 border-b border-gray-200 bg-white rounded-t-[20px]',
  userInfo: 'flex flex-col',
  userName: 'font-bold text-lg',
  userUsername: 'text-sm text-gray-600',
  logoutButton: 'px-4 py-1.5 bg-[#1e5ae6] text-white rounded-full cursor-pointer text-xs font-bold transition-all hover:bg-blue-700 active:scale-95 shadow-sm ml-2',
  main: 'flex flex-1 overflow-hidden h-full max-w-7xl mx-auto w-full bg-white rounded-b-[20px] shadow-2xl',
  sidebar: 'w-[380px] border-r border-gray-200 flex flex-col bg-white overflow-x-hidden overflow-y-auto',
  chatArea: 'flex-1 flex flex-col bg-white overflow-hidden',
  emptyChatMessage: 'flex items-center justify-center h-full text-gray-600 bg-white',
  notificationBanner: 'fixed bottom-5 right-5 bg-yellow-400 text-black px-4 py-3 rounded text-sm',
  loading: 'p-5',
};

export const notification = `
  fixed top-5 right-5 z-50 min-w-[250px] bg-blue-600 text-white p-4 rounded-lg shadow-lg
  animate-slide-in
`;

export const notificationTitle = "font-bold mb-1";
export const notificationContent = "text-sm opacity-90";

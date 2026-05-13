export const getUserActivityStatus = (
    lastActiveAt?: string | null,
    lastLoginAt?: string | null
  ) => {
    const lastTime = lastActiveAt || lastLoginAt;
    if (!lastTime) {
      return {
        level: "never",
        icon: "⚫",
        text: "chưa hoạt động",
        color: "text-gray-500",
      };
    }
  
    const mins =
      Math.floor((Date.now() - new Date(lastTime).getTime()) / 60000);
  
    if (mins <= 5) {
      return {
        level: "online",
        icon: "🟢",
        text: "vừa xong",
        color: "text-green-400",
      };
    }
  
    if (mins <= 30) {
      return {
        level: "recent",
        icon: "🟡",
        text: `${mins} phút trước`,
        color: "text-yellow-400",
      };
    }
  
    const hours = Math.floor(mins / 60);
    if (hours < 24) {
      return {
        level: "offline",
        icon: "⚪",
        text: `${hours} giờ trước`,
        color: "text-gray-400",
      };
    }
  
    const days = Math.floor(hours / 24);
    return {
      level: "offline",
      icon: "⚪",
      text: `${days} ngày trước`,
      color: "text-gray-500",
    };
  };
  
class Contact {
  final int id;
  final String name;
  final String avatar;
  final String initial;

  const Contact({
    required this.id,
    required this.name,
    required this.avatar,
    required this.initial,
  });
}

// 模擬資料，與 React 版本同步
const List<Contact> MOCK_CONTACTS = [
  Contact(id: 1, name: "阿明", avatar: "https://picsum.photos/seed/aming/100/100", initial: "A"),
  Contact(id: 2, name: "阿志", avatar: "https://picsum.photos/seed/azhi/100/100", initial: "A"),
  Contact(id: 3, name: "Betty", avatar: "https://picsum.photos/seed/betty/100/100", initial: "B"),
  Contact(id: 4, name: "Chris", avatar: "https://picsum.photos/seed/chris/100/100", initial: "C"),
  Contact(id: 5, name: "David", avatar: "https://picsum.photos/seed/david/100/100", initial: "D"),
  Contact(id: 6, name: "小美", avatar: "https://picsum.photos/seed/xiaomei/100/100", initial: "X"),
  Contact(id: 7, name: "張三", avatar: "https://picsum.photos/seed/zhangsan/100/100", initial: "Z"),
];

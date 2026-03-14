import 'package:latlong2/latlong2.dart';

class FamilyMember {
  final int id;
  final String name;
  final String relation;
  final String status;
  final String activity;
  final String avatar;
  final LatLng location; // 使用經緯度代替像素百分比，更符合地圖邏輯

  const FamilyMember({
    required this.id,
    required this.name,
    required this.relation,
    required this.status,
    required this.activity,
    required this.avatar,
    required this.location,
  });
}

// 模擬資料，將 React 的百分比轉換為模擬的經緯度 (以台北市為例)
final List<FamilyMember> MOCK_FAMILY = [
  FamilyMember(
    id: 1,
    name: "爸爸",
    relation: "父親",
    status: "在線",
    activity: "正在公司開會",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    location: const LatLng(25.042, 121.535),
  ),
  FamilyMember(
    id: 2,
    name: "媽媽",
    relation: "母親",
    status: "在線",
    activity: "正在超市購物",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
    location: const LatLng(25.048, 121.545),
  ),
  FamilyMember(
    id: 3,
    name: "兒子",
    relation: "長子",
    status: "在線",
    activity: "正在學校上課",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky",
    location: const LatLng(25.035, 121.540),
  ),
  FamilyMember(
    id: 4,
    name: "女兒",
    relation: "長女",
    status: "在線",
    activity: "正在鋼琴課",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mimi",
    location: const LatLng(25.032, 121.550),
  ),
];

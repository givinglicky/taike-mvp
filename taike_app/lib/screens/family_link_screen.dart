import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong2.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../models/family_member.dart';

class FamilyLinkScreen extends StatefulWidget {
  const FamilyLinkScreen({super.key});

  @override
  State<FamilyLinkScreen> createState() => _FamilyLinkScreenState();
}

class _FamilyLinkScreenState extends State<FamilyLinkScreen> {
  FamilyMember? _selectedMember;
  final MapController _mapController = MapController();
  String _mapStyle = 'standard'; // 'standard', 'satellite', 'terrain'

  final Map<String, String> _tileUrls = {
    'standard': 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    'satellite': 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    'terrain': 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
  };

  void _showMapStylePicker() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
      ),
      builder: (context) {
        return Container(
          padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text("切換地圖模式", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              ListTile(
                leading: const Icon(LucideIcons.map),
                title: const Text("標準地圖"),
                selected: _mapStyle == 'standard',
                onTap: () {
                  setState(() => _mapStyle = 'standard');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                leading: const Icon(LucideIcons.globe),
                title: const Text("衛星地圖"),
                selected: _mapStyle == 'satellite',
                onTap: () {
                  setState(() => _mapStyle = 'satellite');
                  Navigator.pop(context);
                },
              ),
              ListTile(
                leading: const Icon(LucideIcons.compass),
                title: const Text("地形圖"),
                selected: _mapStyle == 'terrain',
                onTap: () {
                  setState(() => _mapStyle = 'terrain');
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F4FF),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 1,
        leading: IconButton(
          icon: const Icon(LucideIcons.chevronLeft, color: Color(0xFF5D5FEF)),
          onPressed: () => Navigator.pop(context),
        ),
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: const Color(0xFF5D5FEF),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(LucideIcons.mapPin, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 10),
            const Text(
              "FamilyLink",
              style: TextStyle(
                color: Color(0xFF3A3B7B),
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(LucideIcons.layers, color: Color(0xFF5D5FEF)),
            onPressed: _showMapStylePicker,
          ),
          IconButton(
            icon: const Icon(LucideIcons.bell, color: Color(0xFF5D5FEF)),
            onPressed: () {},
          ),
        ],
      ),
      body: Stack(
        children: [
          // 地圖層
          FlutterMap(
            mapController: _mapController,
            options: const MapOptions(
              initialCenter: LatLng(25.040, 121.542),
              initialZoom: 14.5,
            ),
            children: [
              TileLayer(
                urlTemplate: _tileUrls[_mapStyle]!,
                subdomains: _mapStyle == 'terrain' ? const ['a', 'b', 'c'] : const [],
                userAgentPackageName: 'com.example.taike_app',
              ),
              MarkerLayer(
                markers: MOCK_FAMILY.map((member) => Marker(
                  point: member.location,
                  width: 80,
                  height: 100,
                  child: GestureDetector(
                    onTap: () {
                      setState(() => _selectedMember = member);
                      _mapController.move(member.location, 16);
                    },
                    child: _buildMemberMarker(member),
                  ),
                )).toList(),
              ),
            ],
          ),

          // 下方詳情卡片 (Popup)
          if (_selectedMember != null)
            Positioned(
              bottom: 24,
              left: 16,
              right: 16,
              child: _buildDetailCard(_selectedMember!),
            ),
        ],
      ),
    );
  }

  Widget _buildMemberMarker(FamilyMember member) {
    return Column(
      children: [
        // 氣泡提示 (活動內容)
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          decoration: BoxDecoration(
            color: const Color(0xFF5D5FEF),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            member.activity,
            style: const TextStyle(color: Colors.white, fontSize: 8),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
        const SizedBox(height: 2),
        // 頭像圓圈
        Container(
          decoration: BoxDecoration(
            shape: BoxScheme.circle,
            border: Border.all(color: Colors.white, width: 3),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.2),
                blurRadius: 10,
                offset: const Offset(0, 5),
              ),
            ],
          ),
          child: CircleAvatar(
            backgroundImage: NetworkImage(member.avatar),
            radius: 20,
            backgroundColor: Colors.white,
          ),
        ),
        // 名前標籤
        Container(
          margin: const EdgeInsets.top(4),
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(10),
            boxShadow: [
              BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 4),
            ],
          ),
          child: Text(
            member.name,
            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold),
          ),
        ),
      ],
    );
  }

  Widget _buildDetailCard(FamilyMember member) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(32),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 20,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              CircleAvatar(
                backgroundImage: NetworkImage(member.avatar),
                radius: 30,
                backgroundColor: const Color(0xFFF0F4FF),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      member.name,
                      style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    Row(
                      children: [
                        const Icon(Icons.circle, color: Colors.green, size: 8),
                        const SizedBox(width: 4),
                        Text(
                          "${member.relation} · ${member.status}",
                          style: const TextStyle(color: Colors.grey, fontSize: 14),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              IconButton(
                icon: const Icon(Icons.close, color: Colors.grey),
                onPressed: () => setState(() => _selectedMember = null),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFF8FAFF),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFF0F4FF)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  "目前位置與動態",
                  style: TextStyle(
                    color: Color(0xFF5D5FEF),
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  member.activity,
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () {},
                  icon: const Icon(LucideIcons.messageCircle, size: 18),
                  label: const Text("發送訊息"),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF5D5FEF),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Container(
                decoration: BoxDecoration(
                  border: Border.all(color: const Color(0xFFEEEEEE)),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: IconButton(
                  icon: const Icon(LucideIcons.heart, color: Colors.grey),
                  onPressed: () {},
                  padding: const EdgeInsets.all(14),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

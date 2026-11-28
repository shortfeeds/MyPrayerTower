import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:share_plus/share_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/theme/app_theme.dart';

class PrayerCircleScreen extends StatefulWidget {
  const PrayerCircleScreen({super.key});

  @override
  State<PrayerCircleScreen> createState() => _PrayerCircleScreenState();
}

class _PrayerCircleScreenState extends State<PrayerCircleScreen> {
  static const _key = 'mpt_family_circle';
  final _circleCtrl = TextEditingController(text: 'Our Family Prayer Circle');
  final _intentionCtrl = TextEditingController();
  List<Map<String, dynamic>> _items = [];

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final raw = prefs.getString(_key);
      if (raw != null && mounted) {
        final decoded = jsonDecode(raw);
        if (decoded is List) setState(() => _items = decoded.cast<Map<String, dynamic>>());
      }
    });
  }

  @override
  void dispose() {
    _circleCtrl.dispose();
    _intentionCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_items));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Family Prayer Circle', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.35)),
            ),
            child: Column(
              children: [
                TextField(
                  controller: _circleCtrl,
                  style: const TextStyle(color: Colors.white),
                  decoration: const InputDecoration(labelText: 'Circle Name'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _intentionCtrl,
                  style: const TextStyle(color: Colors.white),
                  decoration: InputDecoration(
                    hintText: 'Share an intention with your family...',
                    hintStyle: TextStyle(color: AppTheme.textSecondary),
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () {
                          if (_intentionCtrl.text.trim().isEmpty) return;
                          setState(() {
                            _items.insert(0, {'text': _intentionCtrl.text.trim(), 'amens': 1});
                          });
                          _intentionCtrl.clear();
                          _save();
                        },
                        style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                        child: const Text('Post Intention'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton(
                      icon: const Icon(LucideIcons.share2, color: AppTheme.goldLight),
                      onPressed: () => Share.share(
                        'Join ${_circleCtrl.text} on MyPrayerTower: https://www.myprayertower.com/prayer-circle?circle=${Uri.encodeComponent(_circleCtrl.text)}',
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          ...List.generate(_items.length, (i) {
            final it = _items[i];
            return Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(color: AppTheme.marianNavySurface, borderRadius: BorderRadius.circular(14)),
              child: Row(
                children: [
                  Expanded(child: Text(it['text']?.toString() ?? '', style: GoogleFonts.inter(color: Colors.white, fontSize: 13))),
                  TextButton.icon(
                    onPressed: () {
                      setState(() => _items[i]['amens'] = ((it['amens'] as int?) ?? 1) + 1);
                      _save();
                    },
                    icon: const Icon(LucideIcons.heart, size: 14, color: Color(0xFF6EE7B7)),
                    label: Text('Amen (${it['amens'] ?? 1})', style: const TextStyle(color: Color(0xFF6EE7B7))),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }
}

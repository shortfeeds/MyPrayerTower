import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/theme/app_theme.dart';

class MilestonesScreen extends StatefulWidget {
  const MilestonesScreen({super.key});

  @override
  State<MilestonesScreen> createState() => _MilestonesScreenState();
}

class _MilestonesScreenState extends State<MilestonesScreen> {
  static const _key = 'mpt_spiritual_milestones';
  List<String> _unlocked = ['morning-7'];

  static const _milestones = [
    ('morning-7', '7 Mornings with Jesus', 'Began seven days with the Morning Sanctuary Offering.'),
    ('candles-10', '10 Candles Lit for Neighbors', 'Carried others’ burdens in prayer before the altar.'),
    ('novena-1', 'First 9-Day Novena Completed', 'Persevered through nine days of faithful intercession.'),
    ('mercy-1', 'Steward of Mercy', 'Logged a sacrifice or shared almsgiving with mission parishes.'),
  ];

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final raw = prefs.getString(_key);
      if (raw != null && mounted) {
        final decoded = jsonDecode(raw);
        if (decoded is List) setState(() => _unlocked = decoded.cast<String>());
      }
    });
  }

  Future<void> _toggle(String id) async {
    setState(() {
      if (_unlocked.contains(id)) {
        _unlocked.remove(id);
      } else {
        _unlocked.add(id);
      }
    });
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_unlocked));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Grace Milestones', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: _milestones.map((m) {
          final active = _unlocked.contains(m.$1);
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: active ? AppTheme.sacredGold : Colors.white12),
            ),
            child: Row(
              children: [
                Icon(LucideIcons.award, color: active ? AppTheme.goldLight : Colors.white24, size: 28),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(m.$2, style: GoogleFonts.cinzel(fontSize: 14.5, fontWeight: FontWeight.w700, color: Colors.white)),
                      const SizedBox(height: 4),
                      Text(m.$3, style: GoogleFonts.inter(fontSize: 11.5, color: AppTheme.textSecondary)),
                    ],
                  ),
                ),
                TextButton(
                  onPressed: () => _toggle(m.$1),
                  child: Text(active ? 'Recorded ✓' : 'Mark', style: TextStyle(color: AppTheme.goldLight)),
                ),
              ],
            ),
          );
        }).toList(),
      ),
    );
  }
}

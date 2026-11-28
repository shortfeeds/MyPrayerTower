import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/theme/app_theme.dart';

class FeastRemindersScreen extends StatefulWidget {
  const FeastRemindersScreen({super.key});

  @override
  State<FeastRemindersScreen> createState() => _FeastRemindersScreenState();
}

class _FeastRemindersScreenState extends State<FeastRemindersScreen> {
  static const _key = 'mpt_feast_reminders';
  List<String> _saved = [];

  static const _feasts = [
    ('advent-1', 'Nov 29', 'First Sunday of Advent', 'Liturgical Season'),
    ('immaculate-conception', 'Dec 8', 'Immaculate Conception of Mary', 'Holy Day of Obligation'),
    ('guadalupe', 'Dec 12', 'Our Lady of Guadalupe', 'Marian Feast'),
    ('christmas', 'Dec 25', 'Nativity of the Lord (Christmas)', 'Holy Day of Obligation'),
    ('mary-mother', 'Jan 1', 'Mary, Mother of God', 'Holy Day of Obligation'),
    ('ash-wednesday', 'Feb 17', 'Ash Wednesday', 'Fasting & Abstinence'),
    ('st-joseph', 'Mar 19', 'Solemnity of St. Joseph', 'Solemnity'),
  ];

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final raw = prefs.getString(_key);
      if (raw != null && mounted) {
        final decoded = jsonDecode(raw);
        if (decoded is List) setState(() => _saved = decoded.cast<String>());
      }
    });
  }

  Future<void> _toggle(String id) async {
    setState(() {
      if (_saved.contains(id)) {
        _saved.remove(id);
      } else {
        _saved.add(id);
      }
    });
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_saved));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Feast Days & Reminders', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(20),
        itemCount: _feasts.length,
        itemBuilder: (context, idx) {
          final f = _feasts[idx];
          final on = _saved.contains(f.$1);
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.3)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(f.$2, style: GoogleFonts.inter(fontSize: 11.5, fontWeight: FontWeight.w800, color: AppTheme.goldLight)),
                    const SizedBox(width: 8),
                    Text(f.$4, style: GoogleFonts.inter(fontSize: 11, color: const Color(0xFF6EE7B7))),
                  ],
                ),
                const SizedBox(height: 6),
                Text(f.$3, style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white)),
                const SizedBox(height: 12),
                Row(
                  children: [
                    OutlinedButton.icon(
                      onPressed: () => _toggle(f.$1),
                      icon: Icon(on ? LucideIcons.bellRing : LucideIcons.bell, size: 14, color: AppTheme.goldLight),
                      label: Text(on ? 'Reminder Saved' : 'Remind Me'),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton.icon(
                      onPressed: () => context.push('/candles/light'),
                      icon: const Icon(LucideIcons.flame, size: 14),
                      label: const Text('Feast Candle'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.sacredGold,
                        foregroundColor: const Color(0xFF090E18),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

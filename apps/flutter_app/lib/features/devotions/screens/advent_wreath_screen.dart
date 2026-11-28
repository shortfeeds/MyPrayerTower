import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';

class AdventWreathScreen extends StatefulWidget {
  const AdventWreathScreen({super.key});

  @override
  State<AdventWreathScreen> createState() => _AdventWreathScreenState();
}

class _AdventWreathScreenState extends State<AdventWreathScreen> {
  static const _key = 'mpt_advent_wreath';
  List<int> _litWeeks = [1];
  int _selected = 1;

  static const _weeks = [
    (1, 'Week 1 — Hope (Prophet’s Candle)', Color(0xFF9333EA), 'Lord Jesus, send Your Holy Spirit upon our preparations for Christmas. Amen.'),
    (2, 'Week 2 — Peace (Bethlehem Candle)', Color(0xFF9333EA), 'O God of peace, prepare our hearts like Bethlehem to welcome Your Son. Amen.'),
    (3, 'Week 3 — Joy (Gaudete Rose Candle)', Color(0xFFEC4899), 'Rejoice in the Lord always! Fill our family table with the joy of the shepherds. Amen.'),
    (4, 'Week 4 — Love (Angel’s Candle)', Color(0xFF9333EA), 'Heavenly Father, teach us to love one another selflessly as we await His birth. Amen.'),
  ];

  @override
  void initState() {
    super.initState();
    SharedPreferences.getInstance().then((prefs) {
      final raw = prefs.getString(_key);
      if (raw != null && mounted) {
        final decoded = jsonDecode(raw);
        if (decoded is List) setState(() => _litWeeks = decoded.cast<int>());
      }
    });
  }

  Future<void> _light(int w) async {
    setState(() {
      _selected = w;
      if (!_litWeeks.contains(w)) _litWeeks.add(w);
    });
    AnalyticsService().trackClick('Light Advent Wreath Candle', category: 'prayer');
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_litWeeks));
  }

  @override
  Widget build(BuildContext context) {
    final current = _weeks.firstWhere((e) => e.$1 == _selected);
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Interactive Advent Wreath', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            children: _weeks.map((w) {
              final lit = _litWeeks.contains(w.$1);
              return InkWell(
                onTap: () => _light(w.$1),
                borderRadius: BorderRadius.circular(18),
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.marianNavySurface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: _selected == w.$1 ? w.$3 : Colors.white12, width: 2),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(LucideIcons.flame, color: lit ? AppTheme.goldLight : Colors.white24, size: 28),
                      const SizedBox(height: 8),
                      Container(width: 24, height: 40, decoration: BoxDecoration(color: w.$3.withValues(alpha: lit ? 1 : 0.4), borderRadius: BorderRadius.circular(4))),
                      const SizedBox(height: 8),
                      Text('Week ${w.$1}', style: GoogleFonts.cinzel(fontSize: 14, fontWeight: FontWeight.w700, color: Colors.white)),
                      Text(lit ? 'Lit ✓' : 'Tap to Light', style: GoogleFonts.inter(fontSize: 11, color: AppTheme.goldLight)),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.35)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(current.$2, style: GoogleFonts.inter(fontSize: 12, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                const SizedBox(height: 8),
                Text('"${current.$4}"', style: GoogleFonts.cormorantGaramond(fontSize: 17, fontStyle: FontStyle.italic, color: Colors.white)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

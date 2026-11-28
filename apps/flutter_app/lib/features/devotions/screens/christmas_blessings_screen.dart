import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';

class ChristmasBlessingsScreen extends StatelessWidget {
  const ChristmasBlessingsScreen({super.key});

  static const _items = [
    (
      'Christmas Eve Crèche Blessing',
      'God of every nation, bless this Nativity scene and all who gaze upon it, that our home may be filled with the peace of Bethlehem. Amen.',
    ),
    (
      'Christmas Tree Blessing',
      'Lord our God, bless this tree and let its lights remind us of Christ, the Light of the world. Amen.',
    ),
    (
      'Epiphany Chalk Blessing (20 + C + M + B + 26)',
      'Christus Mansionem Benedicat — May Christ bless this house and all who live or visit here throughout this year. Amen.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Crèche & Epiphany Blessings', style: GoogleFonts.cinzel(fontSize: 15)),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(20),
        itemCount: _items.length,
        itemBuilder: (context, i) {
          final b = _items[i];
          return Container(
            margin: const EdgeInsets.only(bottom: 14),
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.3)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(b.$1, style: GoogleFonts.cinzel(fontSize: 15.5, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                const SizedBox(height: 8),
                Text('"${b.$2}"', style: GoogleFonts.cormorantGaramond(fontSize: 16, fontStyle: FontStyle.italic, color: Colors.white)),
                const SizedBox(height: 12),
                ElevatedButton.icon(
                  onPressed: () {
                    AnalyticsService().trackClick('Share Christmas Home Blessing', category: 'social');
                    Share.share('✠ ${b.$1} ✠\n\n"${b.$2}"\n\nMyPrayerTower: https://www.myprayertower.com/christmas-blessings');
                  },
                  icon: const Icon(LucideIcons.share2, size: 14),
                  label: const Text('Share Family Blessing'),
                  style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

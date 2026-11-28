import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';

class PriestBlessingsScreen extends StatelessWidget {
  const PriestBlessingsScreen({super.key});

  static const _blessings = [
    (
      'Blessing for the Sick & Suffering',
      'May the Lord Jesus Christ be with you to defend you, within you to preserve you, before you to lead you, and above you to bless you in body and soul. Amen.',
    ),
    (
      'Blessing for Expectant Mothers & Families',
      'May Almighty God watch tenderly over mother and child with peace, health, and angelic protection. Amen.',
    ),
    (
      'Blessing for Anxiety & Peace at Home',
      'The peace of God, which surpasses all understanding, guard your heart and mind in Christ Jesus tonight and always. Amen.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('30-Second Priest Blessings', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          ..._blessings.map((b) => Container(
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
                    Text(b.$1, style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                    const SizedBox(height: 8),
                    Text('"${b.$2}"', style: GoogleFonts.cormorantGaramond(fontSize: 16.5, fontStyle: FontStyle.italic, color: Colors.white)),
                  ],
                ),
              )),
          const SizedBox(height: 10),
          ElevatedButton.icon(
            onPressed: () => launchUrl(Uri.parse('https://www.myprayertower.com/priest-blessings'), mode: LaunchMode.externalApplication),
            icon: const Icon(LucideIcons.heart, size: 16),
            label: const Text('Send a Thank-a-Priest Stipend (\$5 / \$15)'),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.sacredGold,
              foregroundColor: const Color(0xFF090E18),
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
          ),
        ],
      ),
    );
  }
}

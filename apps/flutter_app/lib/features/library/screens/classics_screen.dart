import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/theme/app_theme.dart';
import '../../../widgets/voice_mode_selector.dart';

class ClassicsScreen extends StatelessWidget {
  const ClassicsScreen({super.key});

  static const _books = [
    (
      'The Imitation of Christ — Thomas à Kempis',
      'True peace is found not in avoiding crosses, but in uniting daily work and hidden trials to Christ. Seek simplicity of heart and trust God in dryness.',
    ),
    (
      'Story of a Soul — St. Thérèse of Lisieux',
      'Holiness is doing small, ordinary duties with extraordinary love. Offer every minor annoyance, smile, and hidden kindness as a rose to Jesus.',
    ),
    (
      'Introduction to the Devout Life — St. Francis de Sales',
      'Devotion belongs in the home and marketplace—not only the monastery. Begin each day with a brief morning offering and practice gentleness.',
    ),
    (
      'Rerum Novarum — Pope Leo XIII',
      'Every human person bears God’s image and deserves fair wages, Sunday rest, and family protection.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Catholic Classics (5-Min)', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const VoiceModeSelector(),
          const SizedBox(height: 14),
          ..._books.map((b) => Container(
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
                    Text(b.$2, style: GoogleFonts.cormorantGaramond(fontSize: 16.5, color: Colors.white, height: 1.4)),
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      onPressed: () => launchUrl(Uri.parse('https://www.myprayertower.com/classics'), mode: LaunchMode.externalApplication),
                      icon: const Icon(LucideIcons.heart, size: 14, color: AppTheme.goldLight),
                      label: const Text('Sponsor Classic Chapter (\$35)'),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}

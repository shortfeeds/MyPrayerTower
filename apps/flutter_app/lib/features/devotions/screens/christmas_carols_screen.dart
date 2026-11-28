import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';
import '../../../widgets/prayer_sleep_timer_sheet.dart';
import '../../../widgets/voice_mode_selector.dart';

class ChristmasCarolsScreen extends StatelessWidget {
  const ChristmasCarolsScreen({super.key});

  static const _carols = [
    (
      'Adeste Fideles (O Come, All Ye Faithful)',
      'O come, all ye faithful, joyful and triumphant, O come ye to Bethlehem! Venite adoremus Dominum.',
    ),
    (
      'Silent Night (Stille Nacht)',
      'Silent night, holy night, all is calm, all is bright round yon Virgin Mother and Child. Sleep in heavenly peace.',
    ),
    (
      'Veni, Veni, Emmanuel',
      'O come, O come, Emmanuel, and ransom captive Israel. Rejoice! Emmanuel shall come to thee, O Israel.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF080B14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Christmas Carols Sanctuary', style: GoogleFonts.cinzel(fontSize: 15)),
        actions: [
          IconButton(
            icon: const Icon(LucideIcons.moon, color: AppTheme.goldLight),
            onPressed: () {
              AnalyticsService().trackClick('Play Christmas Carol Audio', category: 'prayer');
              PrayerSleepTimerSheet.show(context, onTimerExpired: () {});
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const VoiceModeSelector(),
          const SizedBox(height: 14),
          ..._carols.map((c) => Container(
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
                    Text(c.$1, style: GoogleFonts.cinzel(fontSize: 15, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                    const SizedBox(height: 8),
                    Text(c.$2, style: GoogleFonts.cormorantGaramond(fontSize: 16, fontStyle: FontStyle.italic, color: Colors.white)),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}

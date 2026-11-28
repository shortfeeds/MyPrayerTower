import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lucide_icons/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';
import '../../../widgets/prayer_sleep_timer_sheet.dart';
import '../../../widgets/voice_mode_selector.dart';

class LectioNightScreen extends StatefulWidget {
  const LectioNightScreen({super.key});

  @override
  State<LectioNightScreen> createState() => _LectioNightScreenState();
}

class _LectioNightScreenState extends State<LectioNightScreen> {
  int _stepIdx = 0;
  int _secondsLeft = 180;
  Timer? _timer;
  bool _running = false;
  bool _amen = false;

  static const _steps = [
    (
      '1. Lectio (Read)',
      '"Be still, and know that I am God." — Psalm 46:10\n"Do not be afraid; only have faith." — Mark 5:36',
    ),
    (
      '2. Meditatio (Meditate)',
      'Notice a single word or phrase that speaks to your heart today and repeat it quietly.',
    ),
    (
      '3. Oratio (Pray)',
      'Speak honestly to Jesus about your gratitude, your family, and your intentions.',
    ),
    (
      '4. Contemplatio (Rest)',
      'Rest silently in God’s loving presence before sleep or as you begin your day.',
    ),
  ];

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _toggleTimer() {
    if (_running) {
      _timer?.cancel();
      setState(() => _running = false);
      return;
    }
    setState(() => _running = true);
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_secondsLeft > 0) {
        setState(() => _secondsLeft--);
      } else {
        _timer?.cancel();
        setState(() => _running = false);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final step = _steps[_stepIdx];
    final mins = (_secondsLeft ~/ 60).toString();
    final secs = (_secondsLeft % 60).toString().padLeft(2, '0');

    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Lectio Divina & Night Prayer', style: GoogleFonts.cinzel(fontSize: 16)),
        actions: [
          IconButton(
            icon: const Icon(LucideIcons.moon, color: AppTheme.goldLight),
            onPressed: () => PrayerSleepTimerSheet.show(
              context,
              onTimerExpired: () {
                _timer?.cancel();
                if (mounted) setState(() => _running = false);
              },
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const VoiceModeSelector(),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: List.generate(_steps.length, (i) {
              final selected = i == _stepIdx;
              return ChoiceChip(
                selected: selected,
                selectedColor: AppTheme.sacredGold,
                backgroundColor: AppTheme.marianNavySurface,
                label: Text(
                  _steps[i].$1,
                  style: GoogleFonts.inter(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: selected ? const Color(0xFF090E18) : AppTheme.textPrimary,
                  ),
                ),
                onSelected: (_) => setState(() => _stepIdx = i),
              );
            }),
          ),
          const SizedBox(height: 18),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.35)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  step.$1,
                  style: GoogleFonts.cinzel(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppTheme.goldLight,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  step.$2,
                  style: GoogleFonts.cormorantGaramond(
                    fontSize: 18,
                    fontStyle: FontStyle.italic,
                    color: AppTheme.textPrimary,
                    height: 1.45,
                  ),
                ),
                const SizedBox(height: 20),
                Row(
                  children: [
                    OutlinedButton.icon(
                      onPressed: _toggleTimer,
                      icon: Icon(_running ? LucideIcons.pause : LucideIcons.play, size: 15),
                      label: Text('Timer $mins:$secs'),
                    ),
                    const Spacer(),
                    ElevatedButton(
                      onPressed: () {
                        if (_stepIdx < _steps.length - 1) {
                          setState(() => _stepIdx++);
                        } else {
                          setState(() => _amen = true);
                          AnalyticsService().trackClick('Say Amen & Seal Prayer', category: 'amen');
                        }
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.sacredGold,
                        foregroundColor: const Color(0xFF090E18),
                      ),
                      child: Text(
                        _stepIdx < _steps.length - 1
                            ? 'Next Step'
                            : (_amen ? 'Amen Sealed' : 'Complete & Amen'),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.25)),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Featured Catholic Retreats & Monasteries', style: GoogleFonts.inter(fontSize: 12, fontWeight: FontWeight.w700, color: AppTheme.goldLight)),
                      const SizedBox(height: 2),
                      Text('List your retreat house or pilgrimage shrine.', style: GoogleFonts.inter(fontSize: 11, color: AppTheme.textSecondary)),
                    ],
                  ),
                ),
                TextButton(
                  onPressed: () => launchUrl(
                    Uri.parse('https://www.myprayertower.com/for-churches/featured'),
                    mode: LaunchMode.externalApplication,
                  ),
                  child: const Text('List →'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

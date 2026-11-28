import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';

class AdorationScreen extends StatefulWidget {
  const AdorationScreen({super.key});

  @override
  State<AdorationScreen> createState() => _AdorationScreenState();
}

class _AdorationScreenState extends State<AdorationScreen> {
  int _minutes = 15;
  int _secondsLeft = 15 * 60;
  bool _running = false;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _selectDuration(int m) {
    _timer?.cancel();
    setState(() {
      _running = false;
      _minutes = m;
      _secondsLeft = m * 60;
    });
  }

  void _toggle() {
    if (_running) {
      _timer?.cancel();
      setState(() => _running = false);
      return;
    }
    AnalyticsService().trackClick('Eucharistic Adoration', category: 'prayer');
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
    final mm = (_secondsLeft ~/ 60).toString().padLeft(2, '0');
    final ss = (_secondsLeft % 60).toString().padLeft(2, '0');
    return Scaffold(
      backgroundColor: const Color(0xFF080B14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Eucharistic Adoration', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Container(
            padding: const EdgeInsets.all(28),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(28),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.45)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('✠', style: GoogleFonts.cinzel(fontSize: 42, color: AppTheme.goldLight)),
                const SizedBox(height: 12),
                Text(
                  '$mm:$ss',
                  style: GoogleFonts.inter(fontSize: 48, fontWeight: FontWeight.w900, color: AppTheme.goldLight),
                ),
                const SizedBox(height: 12),
                Text(
                  '"Come to me, all you who are weary and burdened, and I will give you rest." — Mt 11:28',
                  textAlign: TextAlign.center,
                  style: GoogleFonts.cormorantGaramond(fontSize: 16, fontStyle: FontStyle.italic, color: AppTheme.textSecondary),
                ),
                const SizedBox(height: 20),
                Wrap(
                  spacing: 8,
                  children: [15, 30, 60].map((m) {
                    final sel = _minutes == m;
                    return ChoiceChip(
                      selected: sel,
                      selectedColor: AppTheme.sacredGold,
                      backgroundColor: AppTheme.sacredNavy950,
                      label: Text(m == 60 ? 'Holy Hour' : '${m}m'),
                      onSelected: (_) => _selectDuration(m),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _toggle,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.sacredGold,
                      foregroundColor: const Color(0xFF090E18),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: Text(_running ? 'Pause Adoration' : 'Begin Adoration'),
                  ),
                ),
                const SizedBox(height: 12),
                TextButton(
                  onPressed: () => launchUrl(
                    Uri.parse('https://www.myprayertower.com/adoration'),
                    mode: LaunchMode.externalApplication,
                  ),
                  child: Text(
                    'Sponsor This Holy Hour for Vocations (\$10)',
                    style: GoogleFonts.inter(fontSize: 12, color: AppTheme.goldLight, fontWeight: FontWeight.w600),
                  ),
                ),
                TextButton(
                  onPressed: () => launchUrl(
                    Uri.parse('https://www.myprayertower.com/for-churches/featured'),
                    mode: LaunchMode.externalApplication,
                  ),
                  child: Text(
                    'Featured Catholic Retreats & Shrines →',
                    style: GoogleFonts.inter(fontSize: 11.5, color: AppTheme.textSecondary),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

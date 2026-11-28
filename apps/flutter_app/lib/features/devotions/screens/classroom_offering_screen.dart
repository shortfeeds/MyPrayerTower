import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/theme/app_theme.dart';

class ClassroomOfferingScreen extends StatefulWidget {
  const ClassroomOfferingScreen({super.key});

  @override
  State<ClassroomOfferingScreen> createState() => _ClassroomOfferingScreenState();
}

class _ClassroomOfferingScreenState extends State<ClassroomOfferingScreen> {
  int _seconds = 180;
  bool _running = false;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _toggle() {
    if (_running) {
      _timer?.cancel();
      setState(() => _running = false);
      return;
    }
    setState(() => _running = true);
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_seconds > 0) {
        setState(() => _seconds--);
      } else {
        _timer?.cancel();
        setState(() => _running = false);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final mm = (_seconds ~/ 60).toString().padLeft(2, '0');
    final ss = (_seconds % 60).toString().padLeft(2, '0');
    return Scaffold(
      backgroundColor: const Color(0xFF080B14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('School & Youth Morning Mode', style: GoogleFonts.cinzel(fontSize: 15)),
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: AppTheme.marianNavySurface,
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.45)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('$mm:$ss', style: GoogleFonts.inter(fontSize: 40, fontWeight: FontWeight.w900, color: AppTheme.goldLight)),
                const SizedBox(height: 14),
                Text(
                  '"O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys, and sufferings of this day for all the intentions of Your Sacred Heart. Amen."',
                  textAlign: TextAlign.center,
                  style: GoogleFonts.cormorantGaramond(fontSize: 18, color: Colors.white, height: 1.45),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _toggle,
                    style: ElevatedButton.styleFrom(backgroundColor: AppTheme.sacredGold, foregroundColor: const Color(0xFF090E18)),
                    child: Text(_running ? 'Pause' : 'Start 3-Min Morning Offering'),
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

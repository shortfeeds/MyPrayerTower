import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import 'package:lucide_icons/lucide_icons.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/services/analytics_service.dart';
import '../../../core/theme/app_theme.dart';

class RosaryRoomScreen extends StatefulWidget {
  const RosaryRoomScreen({super.key});

  @override
  State<RosaryRoomScreen> createState() => _RosaryRoomScreenState();
}

class _RosaryRoomScreenState extends State<RosaryRoomScreen> {
  final _codeCtrl = TextEditingController(text: 'MPT101');
  bool _joined = false;
  String _mystery = 'Joyful Mysteries';
  int _decade = 1;
  int _bead = 1;
  int _participants = 1;
  Timer? _pollTimer;

  @override
  void dispose() {
    _pollTimer?.cancel();
    _codeCtrl.dispose();
    super.dispose();
  }

  Future<void> _fetchRoom() async {
    try {
      final code = _codeCtrl.text.trim().toUpperCase();
      final res = await http
          .get(Uri.parse('https://www.myprayertower.com/api/rosary/room?code=$code'))
          .timeout(const Duration(seconds: 5));
      if (res.statusCode == 200 && mounted) {
        final room = jsonDecode(res.body)['room'];
        if (room != null) {
          setState(() {
            _mystery = room['mystery'] ?? _mystery;
            _decade = room['decade'] ?? _decade;
            _bead = room['bead'] ?? _bead;
            _participants = room['participants'] ?? _participants;
          });
        }
      }
    } catch (_) {}
  }

  Future<void> _join() async {
    setState(() => _joined = true);
    final code = _codeCtrl.text.trim().toUpperCase();
    http
        .post(
          Uri.parse('https://www.myprayertower.com/api/rosary/room'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'code': code, 'join': true}),
        )
        .ignore();
    _fetchRoom();
    _pollTimer = Timer.periodic(const Duration(seconds: 3), (_) => _fetchRoom());
  }

  Future<void> _nextBead() async {
    HapticFeedback.selectionClick();
    final nextBead = _bead >= 10 ? 1 : _bead + 1;
    final nextDecade = _bead >= 10 ? (_decade >= 5 ? 1 : _decade + 1) : _decade;
    setState(() {
      _bead = nextBead;
      _decade = nextDecade;
    });
    AnalyticsService().trackClick('Holy Rosary Mystery / Decade', category: 'rosary');
    final code = _codeCtrl.text.trim().toUpperCase();
    http
        .post(
          Uri.parse('https://www.myprayertower.com/api/rosary/room'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'code': code,
            'mystery': _mystery,
            'decade': nextDecade,
            'bead': nextBead,
          }),
        )
        .ignore();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.sacredNavy950,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text('Family Rosary Room', style: GoogleFonts.cinzel(fontSize: 16)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: !_joined
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'Enter or Create a Live Rosary Room Code',
                    style: GoogleFonts.inter(color: AppTheme.textSecondary, fontSize: 13),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _codeCtrl,
                    style: GoogleFonts.inter(color: Colors.white, fontWeight: FontWeight.w700),
                    decoration: InputDecoration(
                      filled: true,
                      fillColor: AppTheme.marianNavySurface,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                  ),
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _join,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.sacredGold,
                      foregroundColor: const Color(0xFF090E18),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('Join Live Rosary Room'),
                  ),
                ],
              )
            : Container(
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(
                  color: AppTheme.marianNavySurface,
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: AppTheme.sacredGold.withValues(alpha: 0.4)),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      'ROOM ${_codeCtrl.text.toUpperCase()} • $_participants Faithful',
                      style: GoogleFonts.inter(color: AppTheme.goldLight, fontSize: 11, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 10),
                    Text(_mystery, style: GoogleFonts.cinzel(fontSize: 20, color: Colors.white)),
                    const SizedBox(height: 8),
                    Text(
                      'Decade $_decade • Bead $_bead / 10',
                      style: GoogleFonts.inter(fontSize: 22, fontWeight: FontWeight.w900, color: AppTheme.goldLight),
                    ),
                    const SizedBox(height: 18),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: _nextBead,
                        icon: const Icon(LucideIcons.circleDot, size: 16),
                        label: const Text('Pray Hail Mary (Next Bead)'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppTheme.sacredGold,
                          foregroundColor: const Color(0xFF090E18),
                          padding: const EdgeInsets.symmetric(vertical: 14),
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextButton.icon(
                      onPressed: () {
                        Share.share('📿 Join our Live Rosary Room (${_codeCtrl.text.toUpperCase()}) on MyPrayerTower: https://www.myprayertower.com/rosary/room');
                      },
                      icon: const Icon(LucideIcons.share2, size: 15, color: AppTheme.goldLight),
                      label: const Text('Invite Family', style: TextStyle(color: AppTheme.goldLight)),
                    ),
                  ],
                ),
              ),
      ),
    );
  }
}

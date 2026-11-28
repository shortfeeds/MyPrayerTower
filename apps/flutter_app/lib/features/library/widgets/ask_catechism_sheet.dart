import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import 'package:lucide_icons/lucide_icons.dart';
import '../../../core/theme/app_theme.dart';

class AskCatechismSheet extends StatefulWidget {
  const AskCatechismSheet({super.key});

  static void show(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppTheme.marianNavySurface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => const AskCatechismSheet(),
    );
  }

  @override
  State<AskCatechismSheet> createState() => _AskCatechismSheetState();
}

class _AskCatechismSheetState extends State<AskCatechismSheet> {
  final _ctrl = TextEditingController();
  List<Map<String, dynamic>> _results = [];
  bool _loading = false;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  Future<void> _search(String q) async {
    if (q.trim().length < 2) return;
    setState(() => _loading = true);
    try {
      final res = await http
          .get(Uri.parse('https://www.myprayertower.com/api/catechism/ask?q=${Uri.encodeComponent(q.trim())}'))
          .timeout(const Duration(seconds: 6));
      if (res.statusCode == 200 && mounted) {
        final list = jsonDecode(res.body)['results'];
        if (list is List) {
          setState(() => _results = list.whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList());
        }
      }
    } catch (_) {}
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(context).viewInsets.bottom + 20),
        child: SizedBox(
          height: MediaQuery.of(context).size.height * 0.65,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Ask the Catechism (CCC)',
                style: GoogleFonts.cinzel(fontSize: 18, fontWeight: FontWeight.w700, color: AppTheme.goldLight),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _ctrl,
                      style: const TextStyle(color: Colors.white),
                      decoration: InputDecoration(
                        hintText: 'e.g. Eucharist, Confession, Grace...',
                        hintStyle: const TextStyle(color: Colors.white54),
                        filled: true,
                        fillColor: AppTheme.sacredNavy950,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onSubmitted: _search,
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    onPressed: () => _search(_ctrl.text),
                    icon: const Icon(LucideIcons.search, color: Color(0xFF090E18)),
                    style: IconButton.styleFrom(backgroundColor: AppTheme.sacredGold),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (_loading) const Center(child: CircularProgressIndicator()),
              if (!_loading)
                Expanded(
                  child: ListView.separated(
                    itemCount: _results.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final r = _results[i];
                      return Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: AppTheme.sacredNavy950,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              r['citation']?.toString() ?? 'CCC',
                              style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w800, color: AppTheme.goldLight),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              r['content']?.toString() ?? '',
                              style: GoogleFonts.inter(fontSize: 12.5, color: AppTheme.textPrimary),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

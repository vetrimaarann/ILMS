import 'package:flutter/material.dart';

class SunkidzLogo extends StatelessWidget {
  const SunkidzLogo({super.key, this.height = 32});

  final double height;

  @override
  Widget build(BuildContext context) {
    return Image.asset(
      'assets/images/sunkidz_logo.png',
      height: height,
      fit: BoxFit.contain,
      errorBuilder: (context, error, stack) => SizedBox(
        height: height,
        child: const Center(child: Icon(Icons.school)),
      ),
    );
  }
}


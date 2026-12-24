//! Times this renderer against tiny-skia: cargo run --release --example compare
use std::time::Instant;
use tiny_skia::{LineCap, LineJoin, Paint, PathBuilder, Pixmap, Stroke, Transform};

const LETTERS: usize = 20_000;

fn main() {
    // Three curved strokes of 20 points, about the size of あ.
    let points: Vec<[f32; 2]> = (0..60)
        .map(|i| {
            let (s, t) = ((i / 20) as f32, (i % 20) as f32 / 19.0);
            [24.0 + 18.0 * (t * 4.0 + s).sin(), 6.0 + 36.0 * t.powf(1.0 + s / 4.0)]
        })
        .collect();

    let mut picture = vec![0.0; 48 * 48];
    let began = Instant::now();
    for _ in 0..LETTERS {
        kana_render::draw(&points, &[1, 1, 1], 20, 1.25, 5.0, 48, &mut picture);
        std::hint::black_box(&picture);
    }
    println!("this renderer  {:.1} us a letter", began.elapsed().as_secs_f64() * 1e6 / LETTERS as f64);

    let mut paint = Paint::default();
    paint.set_color_rgba8(255, 255, 255, 255);
    let stroke = Stroke { width: 2.5, line_cap: LineCap::Round, line_join: LineJoin::Round, ..Default::default() };
    let mut pixmap = Pixmap::new(48, 48).unwrap();
    let began = Instant::now();
    for _ in 0..LETTERS {
        pixmap.fill(tiny_skia::Color::TRANSPARENT);
        for s in points.chunks(20) {
            let mut path = PathBuilder::new();
            path.move_to(s[0][0], s[0][1]);
            s[1..].iter().for_each(|p| path.line_to(p[0], p[1]));
            pixmap.stroke_path(&path.finish().unwrap(), &paint, &stroke, Transform::identity(), None);
        }
        std::hint::black_box(&pixmap);
    }
    println!("tiny-skia      {:.1} us a letter", began.elapsed().as_secs_f64() * 1e6 / LETTERS as f64);
}

//! Draws kana strokes as small pictures for training, on every CPU core.
//!
//! Gives the same pictures as `render` in ../data.py and lib/recognise/render.ts.
//! The model only understands pictures drawn this way: change all three or none.

use rayon::prelude::*;

pub type Point = [f32; 2];

/// Draws one letter into `picture` (`size * size`, row by row), 1 where there is ink.
/// `points` holds every stroke in turn, `count` points each. Strokes that are not `real` are padding.
pub fn draw(points: &[Point], real: &[u8], count: usize, pen: f32, margin: f32, size: usize, picture: &mut [f32]) {
    picture.fill(0.0);
    let strokes = || points.chunks_exact(count).zip(real).filter(|(_, &r)| r != 0).map(|(s, _)| s);

    let (mut low, mut high) = ([f32::INFINITY; 2], [f32::NEG_INFINITY; 2]);
    for p in strokes().flatten() {
        for axis in 0..2 {
            low[axis] = low[axis].min(p[axis]);
            high[axis] = high[axis].max(p[axis]);
        }
    }
    if low[0] > high[0] {
        return;
    }
    let side = size as f32;
    let scale = (side - 2.0 * margin) / (high[0] - low[0]).max(high[1] - low[1]).max(1e-3);
    let place = |p: Point| [0, 1].map(|a| (p[a] - (low[a] + high[a]) / 2.0) * scale + side / 2.0);

    let reach = pen + 0.5;
    // The rows or columns a line can touch.
    let span = |a: f32, b: f32| {
        let from = (a.min(b) - reach - 1.0).floor().max(0.0) as usize;
        let to = ((a.max(b) + reach).ceil() + 1.0).clamp(0.0, side) as usize;
        from..to
    };
    for stroke in strokes() {
        for pair in stroke.windows(2) {
            let ([x0, y0], [x1, y1]) = (place(pair[0]), place(pair[1]));
            let (dx, dy) = (x1 - x0, y1 - y0);
            let length = (dx * dx + dy * dy).max(1e-9);
            for row in span(y0, y1) {
                for column in span(x0, x1) {
                    let (ox, oy) = (column as f32 + 0.5 - x0, row as f32 + 0.5 - y0);
                    let t = ((ox * dx + oy * dy) / length).clamp(0.0, 1.0);
                    let (gx, gy) = (ox - t * dx, oy - t * dy);
                    let ink = (reach - (gx * gx + gy * gy).sqrt()).min(1.0);
                    let pixel = &mut picture[row * size + column];
                    *pixel = pixel.max(ink);
                }
            }
        }
    }
}

/// The whole batch at once, for Python's ctypes.
///
/// # Safety
/// `points` is `[batch, strokes, count, 2]` floats, `real` is `[batch, strokes]` bytes,
/// `pens` is `[batch]` floats and `pictures` is `[batch, size, size]` floats, none overlapping.
#[no_mangle]
pub unsafe extern "C" fn render_batch(
    points: *const Point, real: *const u8, pens: *const f32, batch: usize, strokes: usize, count: usize,
    margin: f32, size: usize, pictures: *mut f32,
) {
    if batch * strokes * count * size == 0 {
        return;
    }
    let points = std::slice::from_raw_parts(points, batch * strokes * count);
    let real = std::slice::from_raw_parts(real, batch * strokes);
    let pens = std::slice::from_raw_parts(pens, batch);
    let pictures = std::slice::from_raw_parts_mut(pictures, batch * size * size);
    pictures
        .par_chunks_exact_mut(size * size)
        .zip(points.par_chunks_exact(strokes * count))
        .zip(real.par_chunks_exact(strokes))
        .zip(pens)
        .for_each(|(((picture, points), real), &pen)| draw(points, real, count, pen, margin, size, picture));
}

#[cfg(test)]
mod tests {
    use super::*;

    fn drawn(points: &[Point], real: &[u8], count: usize) -> Vec<f32> {
        let mut picture = vec![9.0; 48 * 48];
        draw(points, real, count, 1.25, 5.0, 48, &mut picture);
        picture
    }

    #[test]
    fn fills_the_square_wherever_the_letter_was() {
        let a = drawn(&[[0.0, 0.0], [10.0, 20.0]], &[1], 2);
        let b = drawn(&[[100.0, 40.0], [180.0, 200.0]], &[1], 2);
        assert!(a.iter().zip(&b).all(|(a, b)| (a - b).abs() < 1e-3));
        assert!(a.iter().any(|&ink| ink == 1.0));
    }

    #[test]
    fn padding_and_dots_are_safe() {
        assert!(drawn(&[[0.0, 0.0], [9.0, 9.0]], &[0], 2).iter().all(|&ink| ink == 0.0));
        assert!(drawn(&[[5.0, 5.0], [5.0, 5.0]], &[1], 2).iter().any(|&ink| ink > 0.0));
    }
}

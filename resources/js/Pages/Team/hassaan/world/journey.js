// The whole drive, one line per stop. Change the journey here.
//
//   z, x, y      where the camera is: distance down the road, metres right of it, metres above it
//   tz, tx, ty   what it looks at, in the same terms
//   fov          how wide it sees
//   shift        moves the picture right (+) or left (-), to leave room for the words
//   truck        where the truck is
//   time         0 night, 0.5 first light, 1 sunrise
//   map          0 land, 1 the land drawn as a map
const BOARDS = [-500, -575, -650, -725, -800, -875];
export const boardSide = (i) => (i % 2 ? -1 : 1);

const stop = (z, x, y, tz, tx, ty, fov, shift, truck, time, map = 0) => ({ z, x, y, tz, tx, ty, fov, shift, truck, time, map });

const board = (at, i) => stop(at + 29, boardSide(i) * 3, 4.4, at, boardSide(i) * 17, 6.6, 34, boardSide(i) * 0.2, at - 30, 0.36 + i * 0.045);

export const JOURNEY = {
    home: stop(-9, 4.6, 2.3, -40, -1.2, 3.2, 38, 0.2, -31, 0),
    about: stop(-52, -6, 4.2, -110, 2, 5.5, 42, -0.1, -84, 0.06),
    sohawa: stop(-142.6, 4.6, 1.75, -150, 8, 1.5, 34, 0.2, -186, 0.12),
    'gujar-khan': stop(-202.6, -4.6, 1.75, -210, -8, 1.5, 34, -0.2, -248, 0.17),
    islamabad: stop(-268.6, 4.6, 1.75, -276, 8, 1.5, 34, 0.2, -316, 0.22),
    whatido: stop(-305, -15, 13, -356, 0, 1, 42, 0, -352, 0.28),
    skills: stop(-392, 4, 4.6, -424, 20, 6.4, 36, 0.2, -440, 0.33),
    emberlog: board(BOARDS[0], 0),
    logistics: board(BOARDS[1], 1),
    loaders: board(BOARDS[2], 2),
    karighar: board(BOARDS[3], 3),
    fitness: board(BOARDS[4], 4),
    imagegen: board(BOARDS[5], 5),
    more: stop(-900, 6, 10, -960, 0, 6, 42, 0.12, -940, 0.66),
    experience: stop(-944, 1, 2.6, -975, 0, 7.4, 40, 0.2, -990, 0.74),
    honours: stop(-985, -6, 24, -1090, 0, 12, 44, 0.1, -1036, 0.84, 0.1),
    certificates: stop(-900, -30, 120, -1040, 0, 0, 46, 0, -1056, 0.92, 0.55),
    contact: stop(-230, 10, 330, -640, 0, 0, 46, 0.05, -1066, 1, 1),
};

export const PLACES = {
    stones: [[-150, 8, 0], [-210, -8, 1], [-276, 8, 2]],
    yard: -424,
    boards: BOARDS,
    gantry: -975,
};

const CHANNELS = Object.keys(JOURNEY.home);

/** A smooth path through every stop that never overshoots one (monotone cubic). */
export function path(names) {
    const stops = names.map((name) => JOURNEY[name]);
    const n = stops.length;
    const slopes = {};
    for (const key of CHANNELS) {
        const step = stops.slice(1).map((s, i) => s[key] - stops[i][key]);
        slopes[key] = stops.map((_, i) => {
            if (i === 0 || i === n - 1) return 0;
            const [a, b] = [step[i - 1], step[i]];
            return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
        });
    }
    const now = {};
    return (at) => {
        const i = Math.max(0, Math.min(n - 2, Math.floor(at)));
        const t = Math.max(0, Math.min(1, at - i));
        const [t2, t3] = [t * t, t * t * t];
        for (const key of CHANNELS) {
            now[key] = (2 * t3 - 3 * t2 + 1) * stops[i][key] + (t3 - 2 * t2 + t) * slopes[key][i]
                + (3 * t2 - 2 * t3) * stops[i + 1][key] + (t3 - t2) * slopes[key][i + 1];
        }
        return now;
    };
}

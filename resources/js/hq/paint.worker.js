import { PAINTS } from './paint.js';

onmessage = ({ data }) => {
    const { colour, bump } = PAINTS[data]();
    postMessage({ colour, bump }, [colour.buffer, bump.buffer]);
};

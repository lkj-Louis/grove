// AI 赛博公司 · 古树办公室  |  正式版工位、行走路线与座位
const CYBER_ROSTER_CONFIG = {
    cyber_antigravity:   { key: 'hydrogen', tex: 'cyber_hydrogen', seat: { x: 688, y: 238 }, seatNode: 'SEAT_HYDROGEN', rtNode: 'RT_NORTH', color: '#ffd86b', scale: 0.74, nameTagOffset: 108 },
    cyber_codex_astra:   { key: 'astra',    tex: 'cyber_astra',    seat: { x: 163, y: 376 }, seatNode: 'SEAT_ASTRA',    rtNode: 'RT_NW',    color: '#f8fafc', scale: 0.84, nameTagOffset: 120 },
    cyber_codex_sol:     { key: 'sol',      tex: 'cyber_sol',      seat: { x: 328, y: 370 }, seatNode: 'SEAT_SOL',      rtNode: 'RT_NE',    color: '#6ee7b7', scale: 0.76, nameTagOffset: 110 },
    cyber_gemini_worker: { key: 'runner',   tex: 'cyber_runner',   seat: { x: 163, y: 522 }, seatNode: 'SEAT_RUNNER',   rtNode: 'RT_SW',    color: '#d8b4fe', scale: 0.62, nameTagOffset: 92 },
    cyber_dsh_fish:      { key: 'deepseek', tex: 'cyber_deepseek', seat: { x: 328, y: 520 }, seatNode: 'SEAT_DEEPSEEK', rtNode: 'RT_SE',    color: '#93c5fd', scale: 0.60, nameTagOffset: 90 },
};

// 严格按精灵古树森林墙体、石拱门、书架、工桌与圆桌实测出的防穿模石砖航点图
const CYBER_NAV_NODES = {
    SEAT_ASTRA:    { x: 163, y: 376, region: 'left' },
    ASTRA_EXIT:    { x: 212, y: 318, region: 'left' },
    SEAT_SOL:      { x: 328, y: 370, region: 'left' },
    SOL_EXIT:      { x: 278, y: 318, region: 'left' },
    L_TOP_CORR:    { x: 245, y: 318, region: 'left' },
    L_AISLE_MID:   { x: 245, y: 428, region: 'left' },
    RUNNER_EXIT:   { x: 212, y: 452, region: 'left' },
    SEAT_RUNNER:   { x: 163, y: 522, region: 'left' },
    DEEPSEEK_EXIT: { x: 278, y: 452, region: 'left' },
    SEAT_DEEPSEEK: { x: 328, y: 520, region: 'left' },
    L_AISLE_EAST:  { x: 422, y: 424, region: 'left' },
    L_ARCH:        { x: 439, y: 429, region: 'left' },

    ARCH_W:        { x: 499, y: 430, region: 'center' },
    H_WEST:        { x: 568, y: 405, region: 'center' },
    H_CENTER:      { x: 688, y: 395, region: 'center' },
    H_STUDY_MID:   { x: 688, y: 318, region: 'center' },
    SEAT_HYDROGEN: { x: 688, y: 238, region: 'center' },
    CLAIM_1:       { x: 524, y: 372, region: 'center' },
    CLAIM_2:       { x: 632, y: 372, region: 'center' },
    CLAIM_3:       { x: 746, y: 372, region: 'center' },
    CLAIM_4:       { x: 860, y: 372, region: 'center' },
    H_EAST:        { x: 806, y: 405, region: 'center' },
    ARCH_E:        { x: 885, y: 434, region: 'center' },
    RT_NORTH:      { x: 688, y: 462, region: 'center' },
    H_SW:          { x: 528, y: 482, region: 'center' },
    H_SE:          { x: 845, y: 482, region: 'center' },
    RT_NW:         { x: 576, y: 538, region: 'center' },
    RT_NE:         { x: 800, y: 538, region: 'center' },
    H_BOT_SW:      { x: 535, y: 588, region: 'center' },
    H_BOT_SE:      { x: 840, y: 588, region: 'center' },
    // Floor below both stools. Transit only, no stopping in this lane.
    LOWER_W:       { x: 555, y: 649, region: 'center' },
    LOWER_E:       { x: 823, y: 649, region: 'center' },
    RT_SW:         { x: 624, y: 614, region: 'center' },
    RT_SE:         { x: 752, y: 614, region: 'center' },

    R_MID:         { x: 952, y: 433, region: 'right' },
    LAB_ENTRY:     { x: 1005, y: 357, region: 'lab' },
    LAB_TURN:      { x: 1016, y: 276, region: 'lab' },
    LAB_POTION:    { x: 1009, y: 303, region: 'lab' },
    LAB_CONSOLE:   { x: 1086, y: 275, region: 'lab' },
    // Pass to the right of the plant stand, then approach the rug
    // from below the bedside cabinet. The return takes the same aisle.
    R_TURN:        { x: 1002, y: 475, region: 'right' },
    R_SOUTH:       { x: 1006, y: 540, region: 'bedroom' },
    BED_DOOR:      { x: 1008, y: 621, region: 'bedroom' },
    BED_SPOT:      { x: 1086, y: 640, region: 'bedroom' },
};

const CYBER_NAV_EDGES = {
    SEAT_ASTRA:    ['ASTRA_EXIT'],
    ASTRA_EXIT:    ['SEAT_ASTRA', 'L_TOP_CORR'],
    SEAT_SOL:      ['SOL_EXIT'],
    SOL_EXIT:      ['SEAT_SOL', 'L_TOP_CORR'],
    L_TOP_CORR:    ['ASTRA_EXIT', 'SOL_EXIT', 'L_AISLE_MID'],
    L_AISLE_MID:   ['L_TOP_CORR', 'RUNNER_EXIT', 'DEEPSEEK_EXIT', 'L_AISLE_EAST'],
    RUNNER_EXIT:   ['SEAT_RUNNER', 'L_AISLE_MID'],
    SEAT_RUNNER:   ['RUNNER_EXIT'],
    DEEPSEEK_EXIT: ['SEAT_DEEPSEEK', 'L_AISLE_MID'],
    SEAT_DEEPSEEK: ['DEEPSEEK_EXIT'],
    L_AISLE_EAST:  ['L_AISLE_MID', 'L_ARCH'],
    L_ARCH:        ['L_AISLE_EAST', 'ARCH_W'],

    ARCH_W:        ['L_ARCH', 'H_WEST'],
    H_WEST:        ['ARCH_W', 'H_CENTER', 'H_SW', 'CLAIM_1', 'CLAIM_2'],
    H_CENTER:      ['H_WEST', 'H_EAST', 'H_STUDY_MID', 'CLAIM_2', 'CLAIM_3', 'RT_NORTH'],
    H_STUDY_MID:   ['SEAT_HYDROGEN', 'H_CENTER'],
    SEAT_HYDROGEN: ['H_STUDY_MID'],
    CLAIM_1:       ['H_WEST', 'CLAIM_2'],
    CLAIM_2:       ['CLAIM_1', 'H_WEST', 'H_CENTER', 'CLAIM_3'],
    CLAIM_3:       ['CLAIM_2', 'H_CENTER', 'H_EAST', 'CLAIM_4'],
    CLAIM_4:       ['CLAIM_3', 'H_EAST'],
    RT_NORTH:      ['H_CENTER'],
    H_EAST:        ['H_CENTER', 'ARCH_E', 'H_SE', 'CLAIM_3', 'CLAIM_4'],
    H_SW:          ['H_WEST', 'RT_NW', 'H_BOT_SW'],
    H_SE:          ['H_EAST', 'RT_NE', 'H_BOT_SE'],
    RT_NW:         ['H_SW'],
    RT_NE:         ['H_SE'],
    H_BOT_SW:      ['H_SW', 'RT_SW', 'LOWER_W'],
    H_BOT_SE:      ['H_SE', 'RT_SE', 'LOWER_E'],
    LOWER_W:       ['H_BOT_SW','LOWER_E'],
    LOWER_E:       ['H_BOT_SE','LOWER_W'],
    RT_SW:         ['H_BOT_SW'],
    RT_SE:         ['H_BOT_SE'],

    ARCH_E:        ['H_EAST', 'R_MID'],
    R_MID:         ['ARCH_E', 'LAB_ENTRY', 'R_TURN'],
    LAB_ENTRY:     ['R_MID', 'LAB_POTION', 'LAB_TURN'],
    LAB_TURN:      ['LAB_ENTRY', 'LAB_POTION', 'LAB_CONSOLE'],
    LAB_POTION:    ['LAB_ENTRY', 'LAB_TURN'],
    LAB_CONSOLE:   ['LAB_TURN'],
    R_TURN:        ['R_MID', 'R_SOUTH'],
    R_SOUTH:       ['R_TURN', 'BED_DOOR'],
    BED_DOOR:      ['R_SOUTH', 'BED_SPOT'],
    BED_SPOT:      ['BED_DOOR'],
};

const CYBER_WANDER_NODES = ['H_WEST', 'H_CENTER', 'H_EAST', 'H_SW', 'H_SE', 'H_BOT_SW', 'H_BOT_SE', 'LAB_ENTRY', 'LAB_POTION', 'LAB_CONSOLE'];
function detectNavRegion(x, y) {
    if (x < 462) return 'left';
    if (x <= 880) return 'center';
    if (y < 360 && x >= 970) return 'lab';
    if (y >= 540 && x >= 990) return 'bedroom';
    return 'right';
}

// The gap between the bookcases belongs to the supervisor. Other
// members can only approach the shelves from the hall side.
const privateNodes = new Set(['H_STUDY_MID','SEAT_HYDROGEN']);
function nearestNodeInRegion(x, y, restricted) {
    const reg = detectNavRegion(x, y);
    let best = null, bestD = Infinity;
    Object.entries(CYBER_NAV_NODES).forEach(([k, n]) => {
        if (n.region !== reg || restricted && privateNodes.has(k)) return;
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < bestD) { bestD = d; best = k; }
    });
    if (!best) {
        Object.entries(CYBER_NAV_NODES).forEach(([k, n]) => {
            const d = Math.hypot(n.x - x, n.y - y);
            if (d < bestD) { bestD = d; best = k; }
        });
    }
    return best;
}

function buildAngledSegments(pts) {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1], cur = pts[i];
        const dx = cur.x - prev.x, dy = cur.y - prev.y;
        if (Math.abs(dx) < 10 && Math.abs(dy) > 36 && prev.x < 460) {
            const offset = (cur.y > prev.y) ? 14 : -14;
            out.push({ x: prev.x + offset, y: (prev.y + cur.y) / 2 });
        }
        out.push({ x: cur.x, y: cur.y, node: cur.node });
    }
    return out;
}

function findCorridorWaypoints(x, y, targetNode) {
    const restricted = !privateNodes.has(targetNode) && targetNode!=='RT_NORTH';
    const startNode = nearestNodeInRegion(x, y, restricted);
    if (!startNode || !CYBER_NAV_NODES[targetNode]) return [];
    if (startNode === targetNode) {
        return buildAngledSegments([{ x, y }, { x: CYBER_NAV_NODES[targetNode].x, y: CYBER_NAV_NODES[targetNode].y }]);
    }
    const q = [[startNode]], visited = new Set([startNode]);
    let nodeChain = null;
    while (q.length > 0) {
        const path = q.shift();
        const last = path[path.length - 1];
        if (last === targetNode) { nodeChain = path; break; }
        for (const nxt of (CYBER_NAV_EDGES[last] || [])) {
            if (restricted && privateNodes.has(nxt)) continue;
            if (!visited.has(nxt)) { visited.add(nxt); q.push([...path, nxt]); }
        }
    }
    if (!nodeChain) throw new Error("No aisle to "+targetNode);
    const rawPts = [{ x, y }];
    nodeChain.forEach((n, idx) => {
        const pt = CYBER_NAV_NODES[n];
        if (idx === 0 && Math.hypot(pt.x - x, pt.y - y) < 8) return;
        rawPts.push({ x: pt.x, y: pt.y, node: n });
    });
    return buildAngledSegments(rawPts);
}

const meetingPoses = {
    hydrogen:[43,100],astra:[45,99],sol:[45,99],runner:[43,100],deepseek:[45,132]
};

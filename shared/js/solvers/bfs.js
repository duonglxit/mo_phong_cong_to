/**
 * Lõi 1: Phân tích mạch bằng đồ thị BFS (dùng chung cho các bài đấu nối cơ bản).
 * Tách riêng khỏi DOM để tái sử dụng cho nhiều module mô phỏng.
 */
(function (global) {
  function bfsPath(adj, start, target, excludeInternalType = null) {
    if (!adj || !adj[start]) return null;
    const visited = new Set([start]);
    const queue = [[start, []]];
    while (queue.length > 0) {
      const [curr, path] = queue.shift();
      if (curr === target) return path;
      for (const edge of adj[curr]) {
        if (excludeInternalType && edge.internalType === excludeInternalType) continue;
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push([
            edge.to,
            [...path, { from: curr, to: edge.to, wireId: edge.wireId, internalType: edge.internalType }]
          ]);
        }
      }
    }
    return null;
  }

  function bfsReachable(adj, start) {
    const visited = new Set();
    if (!adj || !adj[start]) return visited;
    visited.add(start);
    const queue = [start];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const edge of adj[curr]) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push(edge.to);
        }
      }
    }
    return visited;
  }

  global.SimBFS = { bfsPath, bfsReachable };
})(window);

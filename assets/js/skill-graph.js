/* skill-graph.js — D3 v7 force graph for the home page
   Reads SKILL_GRAPH_DATA injected by home.md layout.
   Pan: click-drag background. Zoom: scroll wheel. Double-click: reset. */
(function () {
  'use strict';

  const container = document.getElementById('skill-graph');
  if (!container || typeof SKILL_GRAPH_DATA === 'undefined') return;

  const C = {
    post:    '#7c6cf2',
    cert:    '#3fb68b',
    tag:     '#e8a33d',
    edge:    '#2e3038',
    edge_hi: '#9aa0ab',
    label:   '#6b7080',
    label_hi:'#c8cad4',
    bg:      '#1a1a1a',
  };

  const SKIP = new Set(['offsec', 'proving-grounds']);
  const { posts, certs } = SKILL_GRAPH_DATA;

  // ── Build nodes + links ──────────────────────────────────────
  const nodeMap = new Map();
  const nodes   = [];
  const links   = [];

  function addNode(n) {
    if (!nodeMap.has(n.id)) { nodeMap.set(n.id, n); nodes.push(n); }
    return nodeMap.get(n.id);
  }

  const tagCount = {};
  posts.forEach(p => {
    p.tags.filter(t => !SKIP.has(t)).forEach(t => {
      tagCount[t] = (tagCount[t] || 0) + 1;
    });
  });
  certs.forEach(c => {
    c.skills.forEach(s => { tagCount[s] = (tagCount[s] || 0) + 1; });
  });

  posts.forEach(p => {
    const techTags = p.tags.filter(t => !SKIP.has(t));
    if (!techTags.length) return;
    const label = p.title
      .replace(/offsec proving grounds\s*[-–]\s*/i, '')
      .replace(/\s+walkthrough/i, '');
    addNode({ id: p.url, type: 'post', label, url: p.url, links: techTags.length });
  });

  certs.forEach(c => {
    addNode({ id: c.id, type: 'cert', label: c.label, url: null, links: c.skills.length });
  });

  posts.forEach(p => {
    const techTags = p.tags.filter(t => !SKIP.has(t));
    if (!techTags.length) return;
    techTags.forEach(t => {
      addNode({ id: t, type: 'tag', label: t, url: null, links: tagCount[t] || 1 });
      links.push({ source: p.url, target: t });
    });
  });

  certs.forEach(c => {
    c.skills.filter(s => nodeMap.has(s)).forEach(s => {
      links.push({ source: c.id, target: s });
    });
  });

  // ── Node radius ──────────────────────────────────────────────
  function nodeR(d) {
    return Math.max(8, Math.min(26, 3.8 * Math.sqrt((d.links || 1) + 1)));
  }

  // ── Dimensions ───────────────────────────────────────────────
  function dims() {
    return { w: container.clientWidth || 900, h: container.clientHeight || 520 };
  }
  let { w: W, h: H } = dims();

  // ── SVG ──────────────────────────────────────────────────────
  const svg = d3.select(container)
    .append('svg')
    .attr('width',   '100%')
    .attr('height',  '100%')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .style('background',    C.bg)
    .style('border-radius', '6px')
    .style('cursor',        'grab');

  // All graph elements live inside this group so zoom transforms them together
  const zoomG = svg.append('g').attr('class', 'zoom-layer');

  // ── Zoom + pan ───────────────────────────────────────────────
  const zoom = d3.zoom()
    .scaleExtent([0.2, 4])
    .on('zoom', e => {
      zoomG.attr('transform', e.transform);
    });

  svg.call(zoom)
    // Double-click to reset view
    .on('dblclick.zoom', () => {
      svg.transition().duration(400).call(zoom.transform, d3.zoomIdentity);
    });

  // Show grab cursor on background, pointer on nodes
  svg.on('mousedown', () => svg.style('cursor', 'grabbing'))
     .on('mouseup',   () => svg.style('cursor', 'grab'));

  // ── Simulation ───────────────────────────────────────────────
  const sim = d3.forceSimulation(nodes)
    .force('link',    d3.forceLink(links).id(d => d.id).distance(72).strength(0.45))
    .force('charge',  d3.forceManyBody().strength(d => d.type === 'tag' ? -80 : -180))
    .force('center',  d3.forceCenter(W / 2, H / 2))
    .force('collide', d3.forceCollide(d => nodeR(d) + 5));

  // ── Draw layers (inside zoomG) ───────────────────────────────
  const linkG = zoomG.append('g').attr('class', 'links');
  const nodeG = zoomG.append('g').attr('class', 'nodes');
  const textG = zoomG.append('g').attr('class', 'labels').style('pointer-events', 'none');

  const link = linkG.selectAll('line')
    .data(links).join('line')
    .attr('stroke', C.edge)
    .attr('stroke-width', 1);

  const node = nodeG.selectAll('circle')
    .data(nodes).join('circle')
    .attr('r', nodeR)
    .attr('fill',         d => hexAlpha(C[d.type], 0.18))
    .attr('stroke',       d => C[d.type])
    .attr('stroke-width', d => d.type === 'post' ? 2 : 1.5)
    .style('cursor', d => d.url ? 'pointer' : 'default')
    .on('click',     (e, d) => {
      // Only navigate if we didn't just drag the node
      if (!e.defaultPrevented && d.url) window.location.href = d.url;
    })
    .on('mouseover', (e, d) => { svg.style('cursor', 'default'); setHighlight(d, true); })
    .on('mouseout',  (e, d) => { svg.style('cursor', 'grab');    setHighlight(d, false); })
    .call(
      d3.drag()
        // Don't let node drag bubble up and trigger canvas pan
        .on('start', (e, d) => {
          e.sourceEvent.stopPropagation();
          if (!e.active) sim.alphaTarget(0.3).restart();
          d.fx = d.x; d.fy = d.y;
        })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end',  (e, d) => {
          if (!e.active) sim.alphaTarget(0);
          d.fx = null; d.fy = null;
        })
    );

  nodeG.selectAll('circle.cert-ring')
    .data(nodes.filter(d => d.type === 'cert')).join('circle')
    .attr('class', 'cert-ring')
    .attr('r',            d => nodeR(d) + 4)
    .attr('fill',         'none')
    .attr('stroke',       d => hexAlpha(C.cert, 0.45))
    .attr('stroke-width', 1)
    .style('pointer-events', 'none');

  const label = textG.selectAll('text')
    .data(nodes).join('text')
    .text(d => d.label)
    .attr('font-size',   d => d.type === 'tag' ? 10 : 11)
    .attr('font-family', 'monospace, "Liberation Mono", Consolas, monospace')
    .attr('fill',        d => d.type === 'tag' ? C.label : C.label_hi)
    .attr('text-anchor', 'middle');

  // ── Tick ─────────────────────────────────────────────────────
  sim.on('tick', () => {
    link.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
    node.attr('cx', d => d.x).attr('cy', d => d.y);
    nodeG.selectAll('circle.cert-ring').attr('cx', d => d.x).attr('cy', d => d.y);
    label.attr('x', d => d.x).attr('y', d => d.y + nodeR(d) + 13);
  });

  // ── Resize ───────────────────────────────────────────────────
  let resizeTimer;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const { w: nW, h: nH } = dims();
      if (Math.abs(nW - W) < 4 && Math.abs(nH - H) < 4) return;
      W = nW; H = nH;
      svg.attr('viewBox', `0 0 ${W} ${H}`);
      sim.force('center', d3.forceCenter(W / 2, H / 2));
      sim.alpha(0.25).restart();
    }, 80);
  }).observe(container);

  // ── Highlight on hover ───────────────────────────────────────
  function setHighlight(hovered, on) {
    const neighbors = new Set();
    if (on) {
      links.forEach(l => {
        const sid = l.source.id !== undefined ? l.source.id : l.source;
        const tid = l.target.id !== undefined ? l.target.id : l.target;
        if (sid === hovered.id || tid === hovered.id) {
          neighbors.add(sid); neighbors.add(tid);
        }
      });
      neighbors.add(hovered.id);
    }
    node.attr('opacity',  d => !on || neighbors.has(d.id) ? 1 : 0.1);
    link.attr('stroke',   l => on && (l.source.id === hovered.id || l.target.id === hovered.id) ? C.edge_hi : C.edge)
        .attr('opacity',  l => !on || l.source.id === hovered.id || l.target.id === hovered.id ? 1 : 0.05);
    label.attr('opacity', d => !on || neighbors.has(d.id) ? 1 : 0.08);
    nodeG.selectAll('circle.cert-ring').attr('opacity', d => !on || neighbors.has(d.id) ? 1 : 0.1);
  }

  // ── Utility ──────────────────────────────────────────────────
  function hexAlpha(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

})();

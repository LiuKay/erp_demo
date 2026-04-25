const STORAGE_KEY = "erp-demo-state-v1";

const viewMeta = {
  dashboard: { title: "首页看板", eyebrow: "今日概览" },
  products: { title: "商品管理", eyebrow: "基础资料" },
  purchase: { title: "采购入库", eyebrow: "库存增加" },
  sales: { title: "销售出库", eyebrow: "库存减少" },
  inventory: { title: "库存查询", eyebrow: "当前余额" },
  logs: { title: "库存流水", eyebrow: "追溯视图" },
};

const app = document.querySelector("#app");
const titleNode = document.querySelector("#viewTitle");
const eyebrowNode = document.querySelector("#viewEyebrow");
const navItems = [...document.querySelectorAll(".nav-item")];
const opsToggle = document.querySelector("#opsToggle");
const opsPanel = document.querySelector("#opsPanel");
const seedButton = document.querySelector("#seedButton");
const exportButton = document.querySelector("#exportButton");

let activeView = "dashboard";
let state = loadState();

function createSeedState() {
  const now = Date.now();
  const products = [
    {
      id: "prd-1",
      sku: "SKU-1001",
      name: "胡桃木文件盘",
      category: "办公",
      unit: "件",
      costPrice: 58,
      salePrice: 96,
      safetyStock: 10,
    },
    {
      id: "prd-2",
      sku: "SKU-1002",
      name: "黄铜卷尺",
      category: "五金",
      unit: "件",
      costPrice: 24,
      salePrice: 42,
      safetyStock: 18,
    },
    {
      id: "prd-3",
      sku: "SKU-1003",
      name: "亚麻收纳盒",
      category: "家居",
      unit: "个",
      costPrice: 36,
      salePrice: 68,
      safetyStock: 15,
    },
    {
      id: "prd-4",
      sku: "SKU-1004",
      name: "钢边样品册",
      category: "展示",
      unit: "本",
      costPrice: 72,
      salePrice: 128,
      safetyStock: 8,
    },
    {
      id: "prd-5",
      sku: "SKU-1005",
      name: "磨砂标签纸",
      category: "耗材",
      unit: "包",
      costPrice: 12,
      salePrice: 25,
      safetyStock: 30,
    },
  ];

  const suppliers = [
    { id: "sup-1", name: "锦川供应", contact: "陈工", phone: "13800001234" },
    { id: "sup-2", name: "南渡商贸", contact: "林小姐", phone: "13800005678" },
  ];

  const customers = [
    { id: "cus-1", name: "栖木概念店", contact: "周店长", phone: "13900002345" },
    { id: "cus-2", name: "原野样板间", contact: "何采购", phone: "13900006789" },
  ];

  const purchaseOrders = [
    createOrder({
      id: "po-1",
      type: "purchase",
      partnerId: "sup-1",
      productId: "prd-1",
      quantity: 26,
      unitPrice: 58,
      note: "首批常备库存补货",
      timestamp: now - 1000 * 60 * 60 * 48,
    }),
    createOrder({
      id: "po-2",
      type: "purchase",
      partnerId: "sup-2",
      productId: "prd-3",
      quantity: 20,
      unitPrice: 36,
      note: "春季陈列准备",
      timestamp: now - 1000 * 60 * 60 * 32,
    }),
    createOrder({
      id: "po-3",
      type: "purchase",
      partnerId: "sup-1",
      productId: "prd-5",
      quantity: 45,
      unitPrice: 12,
      note: "常规耗材补充",
      timestamp: now - 1000 * 60 * 60 * 18,
    }),
  ];

  const salesOrders = [
    createOrder({
      id: "so-1",
      type: "sales",
      partnerId: "cus-1",
      productId: "prd-1",
      quantity: 8,
      unitPrice: 96,
      note: "门店陈列补单",
      timestamp: now - 1000 * 60 * 60 * 16,
    }),
    createOrder({
      id: "so-2",
      type: "sales",
      partnerId: "cus-2",
      productId: "prd-3",
      quantity: 6,
      unitPrice: 68,
      note: "样板间软装",
      timestamp: now - 1000 * 60 * 60 * 10,
    }),
    createOrder({
      id: "so-3",
      type: "sales",
      partnerId: "cus-1",
      productId: "prd-5",
      quantity: 18,
      unitPrice: 25,
      note: "陈列标签更换",
      timestamp: now - 1000 * 60 * 60 * 6,
    }),
  ];

  const inventoryLogs = [
    ...purchaseOrders.map((order) =>
      createLog({
        id: `log-${order.id}`,
        type: "IN",
        orderId: order.id,
        productId: order.productId,
        quantity: order.quantity,
        unitPrice: order.unitPrice,
        note: order.note,
        timestamp: order.timestamp,
      })
    ),
    ...salesOrders.map((order) =>
      createLog({
        id: `log-${order.id}`,
        type: "OUT",
        orderId: order.id,
        productId: order.productId,
        quantity: order.quantity,
        unitPrice: order.unitPrice,
        note: order.note,
        timestamp: order.timestamp,
      })
    ),
  ].sort((a, b) => b.timestamp - a.timestamp);

  return {
    products,
    suppliers,
    customers,
    purchaseOrders: purchaseOrders.sort((a, b) => b.timestamp - a.timestamp),
    salesOrders: salesOrders.sort((a, b) => b.timestamp - a.timestamp),
    inventoryLogs,
  };
}

function createOrder({ id, type, partnerId, productId, quantity, unitPrice, note, timestamp }) {
  return {
    id,
    type,
    partnerId,
    productId,
    quantity,
    unitPrice,
    totalAmount: Number((quantity * unitPrice).toFixed(2)),
    note,
    timestamp,
  };
}

function createLog({ id, type, orderId, productId, quantity, unitPrice, note, timestamp }) {
  return { id, type, orderId, productId, quantity, unitPrice, note, timestamp };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      persist(seed);
      return seed;
    }
    return JSON.parse(raw);
  } catch (_error) {
    const seed = createSeedState();
    persist(seed);
    return seed;
  }
}

function persist(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

function updateState(mutator) {
  state = mutator(state);
  persist(state);
  renderActiveView();
}

function getInventoryMap() {
  return state.products.reduce((accumulator, product) => {
    accumulator[product.id] = 0;
    return accumulator;
  }, {});
}

function computeInventoryRows() {
  const inventoryMap = getInventoryMap();

  state.inventoryLogs.forEach((log) => {
    const direction = log.type === "IN" ? 1 : -1;
    inventoryMap[log.productId] = (inventoryMap[log.productId] || 0) + direction * log.quantity;
  });

  return state.products.map((product) => {
    const quantity = inventoryMap[product.id] || 0;
    return {
      ...product,
      quantity,
      stockStatus: quantity <= product.safetyStock ? "warn" : "ok",
    };
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

function generateId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function getProduct(productId) {
  return state.products.find((item) => item.id === productId);
}

function getPartnerName(type, partnerId) {
  const collection = type === "purchase" ? state.suppliers : state.customers;
  return collection.find((item) => item.id === partnerId)?.name || "-";
}

function cloneTemplate(id) {
  const template = document.querySelector(`#${id}`);
  return template.content.firstElementChild.cloneNode(true);
}

function showToast(message) {
  const oldToast = document.querySelector(".toast");
  oldToast?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2200);
}

function setOptions(selectNode, collection, placeholder) {
  selectNode.innerHTML = collection
    .map((item) => `<option value="${item.id}">${placeholder(item)}</option>`)
    .join("");
}

function renderTable(columns, rows) {
  if (!rows.length) {
    return `<p class="empty-state">暂无记录</p>`;
  }

  return `
    <div class="table-shell">
      <table>
        <thead>
          <tr>
            ${columns.map((column) => `<th>${column.label}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  ${columns
                    .map((column) => `<td data-label="${column.label}">${column.render(row)}</td>`)
                    .join("")}
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderList(items) {
  if (!items.length) {
    return `<p class="empty-state">暂无需要关注的数据</p>`;
  }

  return `
    <div class="list-shell">
      ${items
        .map(
          (item) => `
            <article class="list-row">
              <div class="list-main">
                <div class="list-head">
                  <p class="item-title">${item.title}</p>
                  <div class="list-trailing">${item.trailing}</div>
                </div>
                <p class="item-meta">${item.meta}</p>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderDashboard(root) {
  const inventoryRows = computeInventoryRows();
  const lowStock = inventoryRows.filter((item) => item.quantity <= item.safetyStock);
  const inventoryAmount = inventoryRows.reduce((sum, item) => sum + item.quantity * item.costPrice, 0);
  const totalSales = state.salesOrders.reduce((sum, item) => sum + item.totalAmount, 0);
  const stockUnits = inventoryRows.reduce((sum, item) => sum + item.quantity, 0);

  root.querySelector("#metricsGrid").innerHTML = [
    {
      label: "可用库存",
      value: `${stockUnits}`,
      note: `在库商品 ${state.products.length} 种`,
    },
    {
      label: "库存货值",
      value: formatCurrency(inventoryAmount),
      note: `供应商 ${state.suppliers.length} 家`,
    },
    {
      label: "待补货",
      value: `${lowStock.length}`,
      note: `累计销售 ${formatCurrency(totalSales)}`,
    },
  ]
    .map(
      (metric) => `
        <article class="metric-row">
          <div class="metric-copy">
            <p class="metric-label">${metric.label}</p>
            <p class="metric-note">${metric.note}</p>
          </div>
          <p class="metric-value">${metric.value}</p>
        </article>
      `
    )
    .join("");

  root.querySelector("#lowStockList").innerHTML = renderList(
    lowStock.slice(0, 5).map((item) => ({
      title: item.name,
      meta: `${item.sku} · 当前 ${item.quantity}${item.unit} · 安全 ${item.safetyStock}${item.unit}`,
      trailing: `<span class="status-chip warn">需补货</span>`,
    }))
  );

  root.querySelector("#recentLogs").innerHTML = renderList(
    state.inventoryLogs.slice(0, 5).map((log) => {
      const product = getProduct(log.productId);
      return {
        title: product?.name || "-",
        meta: `${log.type} · ${formatDate(log.timestamp)} · ${log.quantity}${product?.unit || ""} · ${formatCurrency(log.unitPrice)}`,
        trailing: "",
      };
    })
  );
}

function renderProducts(root) {
  const searchInput = root.querySelector("#productSearch");
  const tableNode = root.querySelector("#productTable");
  const form = root.querySelector("#productForm");

  const drawTable = () => {
    const keyword = searchInput.value.trim().toLowerCase();
    const rows = computeInventoryRows().filter((item) => {
      return !keyword || item.sku.toLowerCase().includes(keyword) || item.name.toLowerCase().includes(keyword);
    });

    tableNode.innerHTML = renderTable(
      [
        {
          label: "商品",
          render: (row) => `
            <div class="cell-stack">
              <p class="cell-main">${row.name}</p>
              <p class="cell-sub">${row.sku} · ${row.category} · ${row.unit}</p>
            </div>
          `,
        },
        { label: "库存", render: (row) => `<span class="cell-emphasis qty">${row.quantity} ${row.unit}</span>` },
        {
          label: "价格",
          render: (row) => `
            <div class="cell-stack compact">
              <p class="cell-main money">${formatCurrency(row.salePrice)}</p>
              <p class="cell-sub">进价 ${formatCurrency(row.costPrice)}</p>
            </div>
          `,
        },
        {
          label: "状态",
          render: (row) =>
            `<span class="status-chip ${row.stockStatus}">${row.stockStatus === "warn" ? "低库存" : "正常"}</span>`,
        },
      ],
      rows
    );
  };

  searchInput.addEventListener("input", drawTable);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const sku = formData.get("sku").toString().trim();
    if (state.products.some((item) => item.sku.toLowerCase() === sku.toLowerCase())) {
      showToast("商品编码已存在");
      return;
    }

    updateState((current) => ({
      ...current,
      products: [
        {
          id: generateId("prd"),
          sku,
          name: formData.get("name").toString().trim(),
          category: formData.get("category").toString().trim(),
          unit: formData.get("unit").toString().trim(),
          costPrice: Number(formData.get("costPrice")),
          salePrice: Number(formData.get("salePrice")),
          safetyStock: Number(formData.get("safetyStock")),
        },
        ...current.products,
      ],
    }));
    form.reset();
    showToast("商品已保存");
  });

  drawTable();
}

function renderPurchase(root) {
  const form = root.querySelector("#purchaseForm");
  const tableNode = root.querySelector("#purchaseTable");
  setOptions(root.querySelector("#purchaseSupplier"), state.suppliers, (item) => item.name);
  setOptions(root.querySelector("#purchaseProduct"), state.products, (item) => `${item.name} · ${item.sku}`);

  tableNode.innerHTML = renderTable(
    [
      {
        label: "采购单",
        render: (row) => `
          <div class="cell-stack">
            <p class="cell-main">${getProduct(row.productId)?.name || "-"}</p>
            <p class="cell-sub">${row.id.toUpperCase()} · ${getPartnerName("purchase", row.partnerId)}</p>
          </div>
        `,
      },
      { label: "数量", render: (row) => `<span class="cell-emphasis qty">${row.quantity}</span>` },
      {
        label: "金额",
        render: (row) => `
          <div class="cell-stack compact">
            <p class="cell-main money">${formatCurrency(row.totalAmount)}</p>
            <p class="cell-sub">${formatDate(row.timestamp)}</p>
          </div>
        `,
      },
    ],
    state.purchaseOrders
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const order = createOrder({
      id: generateId("po"),
      type: "purchase",
      partnerId: formData.get("supplierId").toString(),
      productId: formData.get("productId").toString(),
      quantity: Number(formData.get("quantity")),
      unitPrice: Number(formData.get("unitPrice")),
      note: formData.get("note").toString().trim(),
      timestamp: Date.now(),
    });

    const log = createLog({
      id: `log-${order.id}`,
      type: "IN",
      orderId: order.id,
      productId: order.productId,
      quantity: order.quantity,
      unitPrice: order.unitPrice,
      note: order.note,
      timestamp: order.timestamp,
    });

    updateState((current) => ({
      ...current,
      purchaseOrders: [order, ...current.purchaseOrders],
      inventoryLogs: [log, ...current.inventoryLogs],
    }));
    form.reset();
    showToast("采购入库完成");
  });
}

function renderSales(root) {
  const form = root.querySelector("#salesForm");
  const tableNode = root.querySelector("#salesTable");
  setOptions(root.querySelector("#salesCustomer"), state.customers, (item) => item.name);
  setOptions(root.querySelector("#salesProduct"), state.products, (item) => `${item.name} · ${item.sku}`);

  tableNode.innerHTML = renderTable(
    [
      {
        label: "销售单",
        render: (row) => `
          <div class="cell-stack">
            <p class="cell-main">${getProduct(row.productId)?.name || "-"}</p>
            <p class="cell-sub">${row.id.toUpperCase()} · ${getPartnerName("sales", row.partnerId)}</p>
          </div>
        `,
      },
      { label: "数量", render: (row) => `<span class="cell-emphasis qty">${row.quantity}</span>` },
      {
        label: "金额",
        render: (row) => `
          <div class="cell-stack compact">
            <p class="cell-main money">${formatCurrency(row.totalAmount)}</p>
            <p class="cell-sub">${formatDate(row.timestamp)}</p>
          </div>
        `,
      },
    ],
    state.salesOrders
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const productId = formData.get("productId").toString();
    const quantity = Number(formData.get("quantity"));
    const inventoryRow = computeInventoryRows().find((item) => item.id === productId);

    if (!inventoryRow || inventoryRow.quantity < quantity) {
      showToast("库存不足，无法出库");
      return;
    }

    const order = createOrder({
      id: generateId("so"),
      type: "sales",
      partnerId: formData.get("customerId").toString(),
      productId,
      quantity,
      unitPrice: Number(formData.get("unitPrice")),
      note: formData.get("note").toString().trim(),
      timestamp: Date.now(),
    });

    const log = createLog({
      id: `log-${order.id}`,
      type: "OUT",
      orderId: order.id,
      productId,
      quantity,
      unitPrice: order.unitPrice,
      note: order.note,
      timestamp: order.timestamp,
    });

    updateState((current) => ({
      ...current,
      salesOrders: [order, ...current.salesOrders],
      inventoryLogs: [log, ...current.inventoryLogs],
    }));
    form.reset();
    showToast("销售出库完成");
  });
}

function renderInventory(root) {
  root.querySelector("#inventoryTable").innerHTML = renderTable(
    [
      {
        label: "商品",
        render: (row) => `
          <div class="cell-stack">
            <p class="cell-main">${row.name}</p>
            <p class="cell-sub">${row.sku} · ${row.category}</p>
          </div>
        `,
      },
      {
        label: "库存",
        render: (row) => `
          <div class="cell-stack compact">
            <p class="cell-main qty">${row.quantity} ${row.unit}</p>
            <p class="cell-sub">安全库存 ${row.safetyStock}</p>
          </div>
        `,
      },
      {
        label: "状态",
        render: (row) =>
          row.stockStatus === "warn"
            ? `<span class="status-chip warn">低于警戒</span>`
            : `<span class="status-chip ok">库存充足</span>`,
      },
    ],
    computeInventoryRows()
  );
}

function renderLogs(root) {
  root.querySelector("#logsTable").innerHTML = renderTable(
    [
      {
        label: "流水",
        render: (row) => `
          <div class="cell-stack">
            <p class="cell-main">${getProduct(row.productId)?.name || "-"}</p>
            <p class="cell-sub">${formatDate(row.timestamp)} · ${row.note || "库存变动"}</p>
          </div>
        `,
      },
      {
        label: "变动",
        render: (row) => `
          <div class="cell-inline">
            <span class="type-chip ${row.type === "IN" ? "in" : "out"}">${row.type}</span>
            <span class="cell-emphasis qty">${row.quantity}</span>
          </div>
        `,
      },
      {
        label: "单价",
        render: (row) => `<span class="money">${formatCurrency(row.unitPrice)}</span>`,
      },
    ],
    state.inventoryLogs
  );
}

function renderActiveView() {
  const meta = viewMeta[activeView];
  titleNode.textContent = meta.title;
  eyebrowNode.textContent = meta.eyebrow;

  navItems.forEach((item) => {
    item.classList.toggle("is-active", item.dataset.view === activeView);
  });

  const root = cloneTemplate(`${activeView}-template`);
  app.replaceChildren(root);

  if (activeView === "dashboard") renderDashboard(root);
  if (activeView === "products") renderProducts(root);
  if (activeView === "purchase") renderPurchase(root);
  if (activeView === "sales") renderSales(root);
  if (activeView === "inventory") renderInventory(root);
  if (activeView === "logs") renderLogs(root);
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    activeView = item.dataset.view;
    renderActiveView();
  });
});

function setOpsPanel(open) {
  opsPanel.hidden = !open;
  opsToggle.setAttribute("aria-expanded", String(open));
}

opsToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  setOpsPanel(opsPanel.hidden);
});

opsPanel.addEventListener("click", (event) => {
  event.stopPropagation();
});

document.addEventListener("click", () => {
  if (!opsPanel.hidden) {
    setOpsPanel(false);
  }
});

seedButton.addEventListener("click", () => {
  state = createSeedState();
  persist(state);
  renderActiveView();
  setOpsPanel(false);
  showToast("基础数据已初始化");
});

exportButton.addEventListener("click", () => {
  const inventory = computeInventoryRows();
  const payload = {
    exportedAt: new Date().toISOString(),
    overview: {
      products: state.products.length,
      stockUnits: inventory.reduce((sum, item) => sum + item.quantity, 0),
      lowStockItems: inventory.filter((item) => item.quantity <= item.safetyStock).length,
    },
    state,
    inventory,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `inventory-snapshot-${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  setOpsPanel(false);
  showToast("数据快照已导出");
});

renderActiveView();

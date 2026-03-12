import React from "react";

const PRODUCTS = [
  {
    id: 1,
    name: "VITAÇAÍ Tradicional",
    flavor: "Tradicional",
    volume: "500ml",
    price: 20,
    emoji: "🟣",
    description: "O sabor clássico do açaí para qualquer hora.",
  },
  {
    id: 2,
    name: "VITAÇAÍ Morango",
    flavor: "Morango",
    volume: "500ml",
    price: 20,
    emoji: "🍓",
    description: "Açaí cremoso com toque especial de morango.",
  },
  {
    id: 3,
    name: "VITAÇAÍ Maracujá",
    flavor: "Maracujá",
    volume: "500ml",
    price: 20,
    emoji: "🥭",
    description: "Combinação refrescante com sabor marcante de maracujá.",
  },
];

function formatBRL(value) {
  return `R$ ${Number(value).toFixed(2).replace(".", ",")}`;
}

function calculateFreeUnits(totalItems) {
  return Math.floor(totalItems / 5);
}

function getPromotionText(totalItems) {
  const freeUnits = calculateFreeUnits(totalItems);

  if (freeUnits > 0) {
    return `Você ganhou ${freeUnits} VITAÇAÍ de 300ml grátis 🎉`;
  }

  const missingItems = 5 - (totalItems % 5 || 5);
  return `Faltam ${missingItems} unidades para ganhar 1 VITAÇAÍ de 300ml grátis`;
}

function buildWhatsAppMessage(customer, cart, subtotal, free300ml) {
  return encodeURIComponent(
    `🍧 *Novo pedido - VITAÇAÍ*\n\n` +
      `*Cliente:* ${customer.name || "Não informado"}\n` +
      `*Telefone:* ${customer.phone || "Não informado"}\n` +
      `*Endereço:* ${customer.address || "Não informado"}\n` +
      `*Referência:* ${customer.reference || "Não informado"}\n\n` +
      `*Itens do pedido:*\n${
        cart.length
          ? cart
              .map(
                (item) =>
                  `- ${item.name} (${item.volume}) x${item.quantity} = ${formatBRL(
                    item.quantity * item.price
                  )}`
              )
              .join("\n")
          : "Nenhum item"
      }\n\n` +
      `${free300ml > 0 ? `*Brinde:* ${free300ml} VITAÇAÍ 300ml grátis\n\n` : ""}` +
      `*Total:* ${formatBRL(subtotal)}\n\n` +
      `Pedido feito pelo site.`
  );
}

function runVitacaiChecks() {
  console.assert(calculateFreeUnits(0) === 0, "Teste falhou: 0 itens não gera brinde.");
  console.assert(calculateFreeUnits(5) === 1, "Teste falhou: 5 itens devem gerar 1 brinde.");
  console.assert(calculateFreeUnits(10) === 2, "Teste falhou: 10 itens devem gerar 2 brindes.");
  console.assert(
    getPromotionText(4) === "Faltam 1 unidades para ganhar 1 VITAÇAÍ de 300ml grátis",
    "Teste falhou: texto da promoção para 4 itens está incorreto."
  );
  console.assert(formatBRL(20) === "R$ 20,00", "Teste falhou: formatação BRL incorreta.");
}

if (typeof window !== "undefined") {
  runVitacaiChecks();
}

export default function VitacaiPedidosSite() {
  const [customer, setCustomer] = React.useState({
    name: "",
    address: "",
    reference: "",
    phone: "",
  });
  const [cart, setCart] = React.useState([]);
  const [search, setSearch] = React.useState("");
  const [step, setStep] = React.useState("menu");

  const filteredProducts = React.useMemo(() => {
    return PRODUCTS.filter((product) =>
      `${product.name} ${product.flavor}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);

      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, amount) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const free300ml = calculateFreeUnits(totalItems);
  const promotionText = getPromotionText(totalItems);
  const whatsappNumber = "5527999999999";
  const whatsappMessage = buildWhatsAppMessage(customer, cart, subtotal, free300ml);
  const canCheckout = Boolean(customer.name && customer.address && cart.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-pink-50 text-slate-800">
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-purple-700">
              Delivery de Açaí
            </p>
            <h1 className="text-2xl font-black md:text-3xl">VITAÇAÍ</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setStep("menu")}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                step === "menu"
                  ? "bg-purple-700 text-white shadow-lg"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              Cardápio
            </button>
            <button
              onClick={() => setStep("checkout")}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                step === "checkout"
                  ? "bg-pink-600 text-white shadow-lg"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              Sacola ({totalItems})
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[28px] bg-gradient-to-r from-purple-800 via-fuchsia-700 to-pink-600 p-6 text-white shadow-2xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  Promoção ativa
                </p>
                <h2 className="text-3xl font-black leading-tight md:text-5xl">
                  Comprou 5 VITAÇAÍ 500ml,
                  <span className="block">ganhou 1 de 300ml grátis.</span>
                </h2>
                <p className="mt-3 text-sm text-white/90 md:text-base">
                  Escolha seu sabor favorito, monte seu pedido e finalize direto no WhatsApp.
                </p>
              </div>
              <div className="rounded-[24px] bg-white/15 p-4 backdrop-blur">
                <p className="text-sm font-medium text-white/90">A partir de</p>
                <p className="text-4xl font-black">R$ 20</p>
                <p className="text-sm text-white/90">cada garrafa de 500ml</p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] bg-white p-6 shadow-xl ring-1 ring-slate-200">
            <p className="text-sm font-bold uppercase tracking-wide text-pink-600">
              Resumo rápido
            </p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Itens na sacola</span>
                <strong>{totalItems}</strong>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <span>Subtotal</span>
                <strong>{formatBRL(subtotal)}</strong>
              </div>
              <div className="rounded-2xl bg-green-50 px-4 py-3 text-green-700">
                <strong>Promoção:</strong> {promotionText}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 pb-10 md:grid-cols-[1.4fr_0.9fr] md:px-6">
        <section className="space-y-6">
          {step === "menu" && (
            <>
              <div className="rounded-[28px] bg-white p-4 shadow-xl ring-1 ring-slate-200">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-black">Cardápio</h3>
                    <p className="text-sm text-slate-500">
                      Visual moderno no estilo app de delivery.
                    </p>
                  </div>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar sabor"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-purple-500 md:max-w-xs"
                  />
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group rounded-[28px] bg-white p-5 shadow-xl ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-2xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-4xl">{product.emoji}</div>
                        <h4 className="mt-3 text-lg font-black leading-tight">
                          {product.name}
                        </h4>
                        <p className="mt-1 text-sm text-slate-500">
                          {product.description}
                        </p>
                      </div>
                      <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                        {product.volume}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-400">
                          Preço
                        </p>
                        <p className="text-2xl font-black">R$ 20</p>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        className="rounded-2xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02]"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === "checkout" && (
            <div className="rounded-[28px] bg-white p-6 shadow-xl ring-1 ring-slate-200">
              <div className="mb-6">
                <h3 className="text-2xl font-black">Dados para entrega</h3>
                <p className="text-sm text-slate-500">
                  Preencha os dados para enviar o pedido no WhatsApp.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="Seu nome"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-purple-500"
                />
                <input
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="Seu WhatsApp"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-purple-500"
                />
                <input
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="Endereço completo"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-purple-500 md:col-span-2"
                />
                <input
                  value={customer.reference}
                  onChange={(e) => setCustomer({ ...customer, reference: e.target.value })}
                  placeholder="Ponto de referência"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-purple-500 md:col-span-2"
                />
              </div>

              <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                <strong>Dica:</strong> troque o número do WhatsApp no código para o número real da loja.
              </div>
            </div>
          )}
        </section>

        <aside className="h-fit rounded-[28px] bg-white p-5 shadow-xl ring-1 ring-slate-200 md:sticky md:top-24">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-purple-700">
                Sua sacola
              </p>
              <h3 className="text-2xl font-black">Pedido</h3>
            </div>
            <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-bold">
              {totalItems} itens
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {cart.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                Sua sacola está vazia. Adicione os sabores para continuar.
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold">{item.name}</h4>
                      <p className="text-sm text-slate-500">{item.volume}</p>
                    </div>
                    <strong>{formatBRL(item.quantity * item.price)}</strong>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="h-9 w-9 rounded-xl bg-slate-100 text-lg font-bold"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="h-9 w-9 rounded-xl bg-slate-100 text-lg font-bold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm text-slate-500">
                      {formatBRL(item.price)} cada
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 space-y-3 border-t pt-5">
            <div className="rounded-2xl bg-green-50 p-4 text-sm text-green-700">
              <strong>Promoção:</strong> {promotionText}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span>Subtotal</span>
              <strong>{formatBRL(subtotal)}</strong>
            </div>

            {free300ml > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span>Brinde 300ml</span>
                <strong>{free300ml} un.</strong>
              </div>
            )}

            {canCheckout ? (
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="block rounded-[20px] bg-green-500 px-4 py-4 text-center text-sm font-black text-white shadow-lg transition hover:scale-[1.01]"
              >
                Finalizar no WhatsApp
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="block w-full cursor-not-allowed rounded-[20px] bg-slate-200 px-4 py-4 text-center text-sm font-black text-slate-500"
              >
                Finalizar no WhatsApp
              </button>
            )}

            {!canCheckout && (
              <p className="text-xs text-slate-500">
                Preencha nome, endereço e adicione pelo menos 1 item para liberar o envio.
              </p>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

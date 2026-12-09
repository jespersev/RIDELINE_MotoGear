import React, { createContext, useContext, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useNavigate,
  useParams,
  Navigate,
  useLocation,
} from "react-router-dom";
import axios from "axios";
import {
  ShoppingBag,
  Menu,
  LogOut,
  User,
  Package,
  ArrowRight,
  Trash2,
  Plus,
  Minus,
  Search,
  ShieldCheck,
  Truck,
  Headphones,
  LayoutDashboard,
} from "lucide-react";
import "./style.css";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});
api.interceptors.request.use((c) => {
  const t = sessionStorage.getItem("rideline_token");
  if (t) c.headers.Authorization = "Bearer " + t;
  return c;
});
const msg = (e) =>
  e.response?.data?.message || e.message || "Something went wrong";
const money = (n) => "₱" + Number(n || 0).toLocaleString("en-PH");
const Auth = createContext(null);
const useAuth = () => useContext(Auth);
function Provider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [cart, setCart] = useState({ items: [] }),
    [notice, setNotice] = useState("");
  const toast = (s) => {
    setNotice(s);
    setTimeout(() => setNotice(""), 4000);
  };
  async function refresh() {
    if (!sessionStorage.getItem("rideline_token")) {
      setLoading(false);
      return;
    }
    try {
      const r = await api.get("/auth/me");
      setUser(r.data.user);
      const c = await api.get("/cart");
      setCart(c.data);
    } catch {
      sessionStorage.removeItem("rideline_token");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function signIn(email, password) {
    const r = await api.post("/auth/login", { email, password });
    sessionStorage.setItem("rideline_token", r.data.token);
    setUser(r.data.user);
    setCart((await api.get("/cart")).data);
  }
  async function signUp(name, email, password, phone) {
    const r = await api.post("/auth/register", {
      name,
      email,
      password,
      phone,
    });
    sessionStorage.setItem("rideline_token", r.data.token);
    setUser(r.data.user);
    setCart((await api.get("/cart")).data);
  }
  function logout() {
    sessionStorage.removeItem("rideline_token");
    setUser(null);
    setCart({ items: [] });
  }
  async function add(product, variantId, quantity = 1) {
    if (!user) {
      toast("Please log in to add items to your cart");
      return false;
    }
    try {
      setCart(
        (
          await api.post("/cart", {
            productId: product._id,
            variantId,
            quantity,
          })
        ).data,
      );
      toast("Added to your cart");
      return true;
    } catch (e) {
      toast(msg(e));
      return false;
    }
  }
  async function change(id, quantity) {
    try {
      setCart((await api.put("/cart/" + id, { quantity })).data);
    } catch (e) {
      toast(msg(e));
    }
  }
  async function remove(id) {
    try {
      setCart((await api.delete("/cart/" + id)).data);
    } catch (e) {
      toast(msg(e));
    }
  }
  return (
    <Auth.Provider
      value={{
        user,
        setUser,
        loading,
        cart,
        setCart,
        toast,
        signIn,
        signUp,
        logout,
        add,
        change,
        remove,
      }}
    >
      {children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Auth.Provider>
  );
}
const imageAlternatives = {"https://cdn-iutgbvdd.sportsbikeshop.co.uk/image/upload/product-legacy/ls2_gloves_dart-ii_black.jpg": ["https://static.wixstatic.com/media/e6fdda_8ca9c942a5954ca69af48d294d6565cd~mv2.png", "https://sklep627853.shoparena.pl/userdata/public/gfx/32941.jpg"], "https://www.ls2helmets.com.au/cdn/shop/files/LS2A70011F0112SM.jpg?v=1764207406&width=1080": ["https://cdn-iutgbvdd.sportsbikeshop.co.uk/image/upload/product-legacy/ls2_gloves_dart-ii_black.jpg", "https://static.wixstatic.com/media/e6fdda_8ca9c942a5954ca69af48d294d6565cd~mv2.png", "https://sklep627853.shoparena.pl/userdata/public/gfx/32941.jpg"], "https://www.ingearmoto.com/cdn/shop/files/alpinestars-nucleon-kr-2i-back-protector-insertalpinestars-4091561.jpg?v=1764887109&width=1445": ["https://www.alpinestars.com/cdn/shop/files/F09C3412-D4EA-4C50-99E9-78E6CD42E271_56dd4dd3-8ff2-4867-aaa4-571273d030b8.png?v=1783755739&width=1600"], "https://static.ticimax.cloud/56909/Uploads/UrunResimleri/buyuk/alpinestars-nucleon-kr-2i-back-protect-ea33a4.png": ["https://www.ingearmoto.com/cdn/shop/files/alpinestars-nucleon-kr-2i-back-protector-insertalpinestars-4091561.jpg?v=1764887109&width=1445", "https://www.alpinestars.com/cdn/shop/files/F09C3412-D4EA-4C50-99E9-78E6CD42E271_56dd4dd3-8ff2-4867-aaa4-571273d030b8.png?v=1783755739&width=1600"]};
function ProductImage({src, alt, loading}) {
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [src]);
  const sources = [src, ...(imageAlternatives[src] || [])].filter(Boolean);
  return <div className="imageframe">{sources[attempt] && <img src={sources[attempt]} alt={alt} loading={loading} onError={() => setAttempt(n => n + 1)} />}</div>;
}
function Header() {
  const { user, cart, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const n = useNavigate();
  const loc = useLocation();
  useEffect(() => setMenu(false), [loc.pathname]);
  return <header className={`siteheader ${loc.pathname === "/" ? "home-header" : "inner-header"}`}>
    <div className="brandbar wrap"><Link to="/" className="wordbrand" aria-label="RIDELINE MotoGear home"><img src="/images/wordmark.png" alt="RIDELINE"/><span>MOTOGEAR</span></Link></div>
    <div className="nav wrap">
      <button className="mobilemenu" onClick={() => setMenu(!menu)} aria-label="Toggle menu" aria-expanded={menu}><Menu /></button>
      <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
        <NavLink to="/" end>Home</NavLink><NavLink to="/products">Products</NavLink><NavLink to="/about">About Us</NavLink>
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        {user?.role === "customer" && <NavLink to="/orders">My Orders</NavLink>}
      </nav>
      <Link to="/" className="centerbrand" aria-label="RIDELINE home"><img src="/images/mark.png" alt="RIDELINE"/></Link>
      <div className="navright">
        {user ? <><Link title="My profile" aria-label="My profile" to="/profile"><User size={20}/></Link><button title="Log out" aria-label="Log out" onClick={() => {logout(); n("/");}}><LogOut size={20}/></button></> : <><Link to="/login">Login</Link><Link to="/admin/login" className="admin-login-link">Admin Login</Link></>}
        {user?.role === "customer" && <Link to="/cart" className="carticon" aria-label="Shopping cart">Cart<b>{cart.items?.reduce((s,i)=>s+i.quantity,0)||0}</b></Link>}
      </div>
    </div>
  </header>;
}
function Footer() {
 return (<footer className="site-footer">
    <div className="footer-identity">
      <img className="footer-mark" src="/images/mark.png" alt="RIDELINE symbol" />
      <span className="footer-divider" aria-hidden="true"></span>
      <div className="footer-brand"><img className="footer-wordmark" src="/images/wordmark.png" alt="RIDELINE" /><span>MOTOGEAR</span></div>
    </div>
    <div className="footer-bottom">Copyright © 2026 Rideline. All rights reserved.</div>
    <div className="footer-social"><div className="social-icons">
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.8" r="1"></circle></svg></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.4C17.3 1.2 16.2 1 14.8 1 11.5 1 9.5 3 9.5 6.6V9H6v4h3.5v8z"></path></svg></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7a3 3 0 0 0-2-2C19 4.5 12 4.5 12 4.5s-7 0-9 .5a3 3 0 0 0-2 2A31 31 0 0 0 .5 12 31 31 0 0 0 1 17a3 3 0 0 0 2 2c2 .5 9 .5 9 .5s7 0 9-.5a3 3 0 0 0 2-2 31 31 0 0 0 .5-5A31 31 0 0 0 23 7z"></path><path className="social-cutout" d="m9.5 8 6 4-6 4z"></path></svg></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.6 7.1a6.9 6.9 0 0 1-4.3-1.5v9.1a6.2 6.2 0 1 1-5.4-6.1v3.2a3 3 0 1 0 2.2 2.9V1h3.2a6.8 6.8 0 0 0 4.3 3.1z"></path></svg></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="X" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2h5.2l4.7 6.3L18.4 2H21l-6.9 8.1L22 22h-5.2l-5.1-6.9L5.6 22H3l7.4-8.7zM7 4H5.5l11.9 16H19z"></path></svg></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="Threads" title="Threads"><span className="threads-icon">@</span></a>
          <a href="https://www.instagram.com/sssev4u" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><span className="linkedin-icon">in</span></a>
        </div></div>
  </footer>);
}
function Layout({ children }) {
  return (
    <>
      <Header />
      <main className={useLocation().pathname === "/" ? "home-content" : "inner-content"}>{children}</main>
      <Footer />
    </>
  );
}
function Wait() {
  return <div className="wrap pad">Loading...</div>;
}
function Fail({ error }) {
  return error ? (
    <p className="error" role="alert">
      {error}
    </p>
  ) : null;
}
function Protected({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <Wait />;
  if (!user) return <Navigate to={admin ? "/admin/login" : "/login"} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
function useProducts(q = "") {
  const [data, setData] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    setLoading(true);
    api
      .get("/products" + q)
      .then((r) => setData(r.data))
      .catch((e) => setError(msg(e)))
      .finally(() => setLoading(false));
  }, [q]);
  return { data, loading, error };
}
function ProductCard({ p }) {
  const { add, user } = useAuth();
  const stock = p.variants.reduce((s, v) => s + v.stock, 0);
  return (
    <article className="product">
      <Link to={"/products/" + p._id}>
        <div className="photo">
          <ProductImage src={p.image} alt={p.name} loading="lazy" />
        </div>
        <p className="muted tiny">{p.category.toUpperCase()}</p>
        <h3>{p.name}</h3>
      </Link>
      <div className="price">{money(p.price)}</div>
      {user?.role === "customer" ? <button
        className="btn"
        disabled={!stock}
        onClick={() => add(p, p.variants.find((v) => v.stock > 0)?._id)}
      >
        {stock ? "Add to Cart" : "Out of Stock"}
      </button> : <Link className="btn" to={"/products/" + p._id}>View details</Link>}
    </article>
  );
}
function Home() {
  const { data, loading } = useProducts();
  return (
    <>
      <section className="hero">
        <div className="wrap herogrid">
          <div>
            <p className="eyebrow">BUILT FOR EVERY MILE</p>
            <h1>
              GEAR UP.
              <br />
              <em>RIDE BEYOND.</em>
            </h1>
            <p>
              Premium protection. Everyday confidence.
              <br />
              Find your next essential for the open road.
            </p>
            <Link className="btn heroBtn" to="/products">
              SHOP NOW <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
      <div className="wrap">
        <div className="categories">
          {["Helmets", "Jackets", "Gloves", "Accessories"].map((c, i) => (
            <Link to={"/products?category=" + c} key={c}>
              <span>0{i + 1}</span>
              <strong>{c}</strong>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
        <div className="sectionhead">
          <div>
            <p className="eyebrow">BEST SELLERS</p>
            <h2>Rider favorites. Road-ready essentials.</h2>
          </div>
          <Link to="/products">View all products →</Link>
        </div>
        {loading ? (
          <Wait />
        ) : (
          <div className="products">
            {data.slice(0, 4).map((p) => (
              <ProductCard key={p._id} p={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
function Products() {
  const loc = useLocation(),
    initial = new URLSearchParams(loc.search).get("category") || "All";
  const [category, setCategory] = useState(initial),
    [search, setSearch] = useState("");
  useEffect(() => setCategory(initial), [initial]);
  const { data, loading, error } = useProducts(
    "?category=" +
      encodeURIComponent(category) +
      "&search=" +
      encodeURIComponent(search),
  );
  return (
    <div className="wrap pad">
      <p className="crumb">Home / Products</p>
      <div className="sectionhead">
        <div>
          <h1>Motorcycle Gear</h1>
          <p>
            Reliable protection. Considered design. Ready for your next ride.
          </p>
        </div>
        <label className="search">
          <Search size={18} />
          <input
            placeholder="Search for gear..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        {["All", "Helmets", "Jackets", "Gloves", "Accessories"].map((c) => (
          <button
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
            key={c}
          >
            {c}
          </button>
        ))}
        <span>{data.length} products</span>
      </div>
      <Fail error={error} />
      {loading ? (
        <Wait />
      ) : (
        <div className="products">
          {data.map((p) => (
            <ProductCard p={p} key={p._id} />
          ))}
        </div>
      )}
      <div className="benefits">
        <div>
          <ShieldCheck /> GEAR YOU CAN TRUST
        </div>
        <div>
          <Truck /> DELIVERED TO YOUR DOOR
        </div>
        <div>
          <Headphones /> HERE TO HELP
        </div>
      </div>
    </div>
  );
}
function Detail() {
  const { id } = useParams(),
    [p, setP] = useState(null),
    [error, setError] = useState(""),
    [variant, setVariant] = useState(""),
    [quantity, setQuantity] = useState(1);
  const { add, user } = useAuth();
  useEffect(() => {
    api
      .get("/products/" + id)
      .then((r) => {
        setP(r.data);
        setVariant(r.data.variants[0]?._id || "");
      })
      .catch((e) => setError(msg(e)));
  }, [id]);
  if (error)
    return (
      <div className="wrap pad">
        <Fail error={error} />
      </div>
    );
  if (!p) return <Wait />;
  const v = p.variants.find((x) => x._id === variant);
  return (
    <div className="wrap pad">
      <p className="crumb">
        <Link to="/products">Products</Link> / {p.name}
      </p>
      <div className="detail">
        <div className="photo">
          <ProductImage src={p.image} alt={p.name} loading="lazy" />
        </div>
        <div>
          <p className="eyebrow">{p.category}</p>
          <h1>{p.name}</h1>
          <h2>{money(p.price)}</h2>
          <p>{p.description}</p>
          <label>
            Color / Size
            <select
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
            >
              {p.variants.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.color} / {v.size} ({v.stock} in stock)
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              max={v?.stock || 1}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Number(e.target.value) || 1))
              }
            />
          </label>
          <p>{v?.stock ? `${v.stock} available` : "Out of stock"}</p>
          {user?.role === "customer" ? <button
            className="btn"
            disabled={!v?.stock || quantity > v.stock}
            onClick={() => add(p, variant, quantity)}
          >
            Add to Cart
          </button> : !user ? <Link className="btn" to="/login">Log in to purchase</Link> : null}
        </div>
      </div>
    </div>
  );
}
function AuthPage({ register = false, adminOnly = false }) {
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [phone, setPhone] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const { signIn, signUp, user } = useAuth(),
    nav = useNavigate();
  if (user && (!adminOnly || user.role === "admin"))
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  async function submit(e) {
    e.preventDefault();
    if (register && password !== confirm)
      return setError("Passwords do not match");
    if (register && !/^09\d{9}$/.test(phone))
      return setError("Enter a valid Philippine mobile number (09XXXXXXXXX)");
    setBusy(true);
    setError("");
    try {
      if (register) await signUp(name, email, password, phone);
      else if (adminOnly) {
        const r = await api.post("/auth/admin/login", { email, password });
        sessionStorage.setItem("rideline_token", r.data.token);
        window.location.assign("/admin");
        return;
      } else await signIn(email, password);
      nav(adminOnly ? "/admin" : "/");
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="authlayout">
      <div className="authvisual">
        <p className="eyebrow">YOUR NEXT RIDE STARTS HERE</p>
        <div>
          <h1>
            A better ride.
            <br />
            The right gear.
          </h1>
          <p>
            Protection you can trust. Style that goes the distance.
            <br />
            Join a community made for the open road.
          </p>
        </div>
        <strong>RIDELINE / MOTOGEAR</strong>
      </div>
      <form className="authform" onSubmit={submit}>
        <p className="eyebrow">
          {adminOnly
            ? "AUTHORIZED STAFF ONLY"
            : register
              ? "JOIN THE RIDELINE COMMUNITY"
              : "GOOD TO SEE YOU AGAIN"}
        </p>
        <h1>
          {adminOnly
            ? "Admin Login"
            : register
              ? "Create Account"
              : "Welcome Back"}
        </h1>
        <p>
          {adminOnly
            ? "Sign in with your RIDELINE administrator account."
            : register
              ? "Get ready for your next adventure."
              : "Log in to your account and get back on the road."}
        </p>
        {register && (
          <label>
            Full Name
            <input
              required
              minLength="2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          </label>
        )}
        {register && (
          <label>
            Mobile Number (Philippines)
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={11}
              minLength={11}
              pattern="09[0-9]{9}"
              title="11 digits starting with 09"
              placeholder="09XXXXXXXXX"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))
              }
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            minLength={register ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </label>
        {register && (
          <label>
            Confirm Password
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
            />
          </label>
        )}
        <Fail error={error} />
        <button className="btn" disabled={busy}>
          {busy ? "Please wait..." : register ? "Create Account" : "Login"}
        </button>
        {!adminOnly && (
          <p className="center">
            {register ? "Already have an account?" : "New to RIDELINE?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Log in" : "Create an account"}
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
function Cart() {
  const { cart, change, remove } = useAuth(),
    nav = useNavigate();
  const items = cart.items?.filter((i) => i.product) || [],
    subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return (
    <div className="wrap pad">
      <p className="crumb">Home / Shopping Cart</p>
      <h1>Your Shopping Cart</h1>
      <p>{items.length} essentials for your next ride.</p>
      <div className="cartgrid">
        <div>
          {items.length ? (
            items.map((i) => {
              const v = i.product.variants.find((v) => v._id === i.variantId);
              return (
                <div className="cartrow" key={i._id}>
                  <ProductImage src={i.product.image} alt={i.product.name} />
                  <div className="cartinfo">
                    <h3>{i.product.name}</h3>
                    <p>
                      Color: {v?.color || "Unknown"} / Size:{" "}
                      {v?.size || "Unknown"}
                    </p>
                    <p>{money(i.product.price)}</p>
                    <button className="textbtn" onClick={() => remove(i._id)}>
                      Remove
                    </button>
                  </div>
                  <div className="qty">
                    <button onClick={() => change(i._id, i.quantity - 1)}>
                      <Minus size={15} />
                    </button>
                    {i.quantity}
                    <button
                      disabled={i.quantity >= Number(v?.stock || 0)}
                      onClick={() => change(i._id, i.quantity + 1)}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                  <b>{money(i.product.price * i.quantity)}</b>
                </div>
              );
            })
          ) : (
            <p>
              Your cart is empty. <Link to="/products">Browse gear</Link>
            </p>
          )}
          <Link className="continue" to="/products">
            ← Continue Shopping
          </Link>
        </div>
        <aside className="summary">
          <h2>Order Summary</h2>
          <p>
            Subtotal <b>{money(subtotal)}</b>
          </p>
          <p>
            Shipping <b>{money(items.length ? 150 : 0)}</b>
          </p>
          <hr />
          <p className="total">
            Total <b>{money(subtotal + (items.length ? 150 : 0))}</b>
          </p>
          <p className="muted">Shipping calculated for standard delivery.</p>
          <button
            className="btn"
            disabled={!items.length}
            onClick={() => nav("/checkout")}
          >
            Proceed to Checkout →
          </button>
          <p className="center muted">
            Secure shopping. More time for the ride.
          </p>
        </aside>
      </div>
    </div>
  );
}
function Checkout() {
  const { cart, user, setCart, toast } = useAuth(),
    nav = useNavigate(),
    [name, setName] = useState(user?.name || ""),
    [phone, setPhone] = useState(user?.phone || ""),
    [address, setAddress] = useState(user?.address || ""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const subtotal =
    cart.items?.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0) ||
    0;
  if (!cart.items?.length) return <Navigate to="/cart" />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api.post("/orders", {
        shippingAddress: { name, phone, address },
      });
      setCart({ items: [] });
      toast("Order placed successfully");
      nav("/order-confirmation/" + r.data._id);
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wrap pad">
      <h1>Checkout</h1>
      <div className="cartgrid">
        <form className="panel" onSubmit={submit}>
          <h2>Delivery Information</h2>
          <label>
            Full Name
            <input
              required
              minLength="2"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Phone Number
            <input
              required
              type="tel"
              inputMode="numeric"
              pattern="09[0-9]{9}"
              maxLength={11}
              minLength={11}
              title="11 digits starting with 09"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))
              }
            />
          </label>
          <label>
            Complete Delivery Address
            <textarea
              required
              minLength="10"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>
          <h3>Payment Method</h3>
          <p>Cash on Delivery (COD)</p>
          <Fail error={error} />
          <button className="btn" disabled={busy}>
            {busy
              ? "Placing order..."
              : "Place Order — " + money(subtotal + 150)}
          </button>
        </form>
        <aside className="summary">
          <h2>Order Summary</h2>
          {cart.items.map((i) => (
            <p key={i._id}>
              {i.product?.name} × {i.quantity}
              <b>{money(i.product?.price * i.quantity)}</b>
            </p>
          ))}
          <hr />
          <p>
            Shipping <b>₱150</b>
          </p>
          <p className="total">
            Total <b>{money(subtotal + 150)}</b>
          </p>
        </aside>
      </div>
    </div>
  );
}
function Confirmation() {
  const { id } = useParams();
  return (
    <div className="wrap pad center">
      <ShieldCheck size={60} color="#f36b21" />
      <h1>Order Confirmed!</h1>
      <p>Thank you for shopping at RIDELINE MotoGear.</p>
      <p>
        Your order reference: <strong>{id}</strong>
      </p>
      <p>Payment: Cash on Delivery</p>
      <Link className="btn" to="/orders">
        View Order History
      </Link>
    </div>
  );
}
function Orders() {
  const [data, setData] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/orders/mine")
      .then((r) => setData(r.data))
      .catch((e) => setError(msg(e)));
  }, []);
  return (
    <div className="wrap pad">
      <h1>My Orders / Order History</h1>
      <p>Track all your RIDELINE purchases and delivery statuses here.</p>
      <Fail error={error} />
      {data.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        data.map((o) => (
          <div className="panel order" key={o._id}>
            <div>
              <strong>Order #{o._id.slice(-8).toUpperCase()}</strong>
              <p>
                {new Date(o.createdAt).toLocaleString()} · {o.status}
              </p>
            </div>
            <div>
              {o.items.map((i, k) => (
                <p key={k}>
                  {i.name} ({i.color}/{i.size}) × {i.quantity}
                </p>
              ))}
            </div>
            <b>{money(o.total)}</b>
          </div>
        ))
      )}
    </div>
  );
}
function Profile() {
  const { user, setUser, toast } = useAuth(),
    [name, setName] = useState(user.name),
    [phone, setPhone] = useState(user.phone || ""),
    [address, setAddress] = useState(user.address || ""),
    [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.put("/auth/profile", { name, phone, address });
      setUser(r.data.user);
      toast("Profile saved");
    } catch (e) {
      toast(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wrap pad">
      <h1>My Profile</h1>
      <form className="panel profile" onSubmit={save}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input value={user.email} disabled />
        </label>
        <label>
          Phone
          <input
            type="tel"
            inputMode="numeric"
            pattern="09[0-9]{9}"
            maxLength={11}
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))
            }
          />
        </label>
        <label>
          Address
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button className="btn" disabled={busy}>
          Save Changes
        </button>
        <Link to="/orders">View Order History →</Link>
      </form>
    </div>
  );
}
function About() {
  return (
    <div className="wrap pad about">
      <p className="eyebrow">RIDELINE / MOTOGEAR</p>
      <h1>For the road. For the ride.</h1>
      <p>
        RIDELINE MotoGear brings together everyday motorcycle essentials:
        helmets, jackets, gloves, and riding accessories. We focus on reliable
        protection, comfortable gear, and a straightforward shopping experience.
      </p>
      <Link className="btn" to="/products">
        Explore Gear →
      </Link>
    </div>
  );
}
const empty = {
  name: "",
  description: "",
  category: "Helmets",
  price: 0,
  image: "",
  active: true,
  variants: [{ color: "Black", size: "Standard", stock: 0 }],
};
function Admin() {
  const location = useLocation();
  const initialTab = location.pathname.split("/")[2] || "dashboard";
  const [tab, setTab] = useState(initialTab),
    [stats, setStats] = useState(null),
    [products, setProducts] = useState([]),
    [orders, setOrders] = useState([]),
    [customers, setCustomers] = useState([]),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(empty),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const { toast } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    setTab(location.pathname.split("/")[2] || "dashboard");
  }, [location.pathname]);
  async function adjustStock(product, variant, delta) {
    try {
      await api.patch("/admin/products/" + product._id + "/stock", {
        variantId: variant._id,
        delta,
      });
      await load();
      toast(delta > 0 ? "Stock added" : "Stock removed");
    } catch (e) {
      toast(msg(e));
    }
  }
  async function load() {
    try {
      const [s, p, o, c] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/products"),
        api.get("/admin/orders"),
        api.get("/admin/customers"),
      ]);
      setStats(s.data);
      setProducts(p.data);
      setOrders(o.data);
      setCustomers(c.data);
    } catch (e) {
      setError(msg(e));
    }
  }
  useEffect(() => {
    load();
  }, []);
  function edit(p) {
    setEditing(p?._id || "new");
    setForm(
      p
        ? {
            ...p,
            variants: p.variants.map((v) => ({
              color: v.color,
              size: v.size,
              stock: v.stock,
            })),
          }
        : { ...empty, variants: [...empty.variants] },
    );
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing === "new") await api.post("/products", form);
      else await api.put("/products/" + editing, form);
      setEditing(null);
      toast("Product saved");
      await load();
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  async function del(p) {
    if (!confirm("Delete " + p.name + "? This cannot be undone.")) return;
    try {
      await api.delete("/products/" + p._id);
      toast("Product deleted");
      load();
    } catch (e) {
      toast(msg(e));
    }
  }
  async function changeStatus(o, status) {
    try {
      await api.patch("/admin/orders/" + o._id, { status });
      toast("Order updated");
      load();
    } catch (e) {
      toast(msg(e));
    }
  }
  async function deleteCustomer(c) {
    if (!confirm("Delete customer " + c.name + "?")) return;
    try {
      await api.delete("/admin/customers/" + c._id);
      toast("Customer deleted");
      load();
    } catch (e) {
      toast(msg(e));
    }
  }
  return (
    <div className="wrap pad">
      <div className="sectionhead">
        <div>
          <p className="eyebrow">RIDELINE MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
        </div>
        <LayoutDashboard size={35} />
      </div>
      <div className="adminnav">
        {[
          "dashboard",
          "products",
          "inventory",
          "orders",
          "customers",
          "sales",
        ].map((t) => (
          <button
            className={tab === t ? "active" : ""}
            key={t}
            onClick={() => {
              nav(t === "dashboard" ? "/admin" : "/admin/" + t);
              setTab(t);
              setEditing(null);
              setError("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <Fail error={error} />
      {tab === "dashboard" && (
        <>
          <div className="statgrid">
            {[
              ["Revenue", money(stats?.revenue)],
              ["Orders", stats?.orders],
              ["Products", stats?.products],
              ["Customers", stats?.customers],
              ["Low / Out Stock", stats?.lowStock],
            ].map(([k, v]) => (
              <div className="panel" key={k}>
                <p>{k}</p>
                <h2>{v ?? "..."}</h2>
              </div>
            ))}
          </div>
          <h2>Recent Orders</h2>
          <OrderTable orders={orders.slice(0, 5)} onStatus={changeStatus} />
        </>
      )}
      {tab === "products" && (
        <>
          <button className="btn" onClick={() => edit(null)}>
            + Add Product
          </button>
          {editing && (
            <form className="panel editor" onSubmit={save}>
              <h2>{editing === "new" ? "Add Product" : "Edit Product"}</h2>
              {[
                ["name", "Product Name"],
                ["description", "Description"],
                ["price", "Price (PHP)"],
                ["image", "Image URL"],
              ].map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    required={k === "name" || k === "price"}
                    type={k === "price" ? "number" : "text"}
                    min={k === "price" ? 0 : undefined}
                    step={k === "price" ? "0.01" : undefined}
                    value={form[k]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [k]:
                          k === "price"
                            ? Number(e.target.value)
                            : e.target.value,
                      })
                    }
                  />
                </label>
              ))}
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {["Helmets", "Jackets", "Gloves", "Accessories"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                />{" "}
                Active
              </label>
              <h3>Variants and Stock</h3>
              {form.variants.map((v, i) => (
                <div className="variant" key={i}>
                  {["color", "size", "stock"].map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        required
                        type={k === "stock" ? "number" : "text"}
                        min={k === "stock" ? 0 : undefined}
                        value={v[k]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            variants: form.variants.map((x, j) =>
                              j === i
                                ? {
                                    ...x,
                                    [k]:
                                      k === "stock"
                                        ? Number(e.target.value)
                                        : e.target.value,
                                  }
                                : x,
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        variants: form.variants.filter((_, j) => j !== i),
                      })
                    }
                    disabled={form.variants.length === 1}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    variants: [
                      ...form.variants,
                      { color: "Black", size: "Standard", stock: 0 },
                    ],
                  })
                }
              >
                + Variant
              </button>
              <div className="actions">
                <button className="btn" disabled={busy}>
                  Save Product
                </button>
                <button type="button" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                    <td>{p.active ? "Active" : "Hidden"}</td>
                    <td>
                      <button onClick={() => edit(p)}>Edit</button>{" "}
                      <button onClick={() => del(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === "inventory" && (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th>Stock</th>
                <th>Indicator</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {products.flatMap((p) =>
                p.variants.map((v, i) => (
                  <tr key={p._id + i}>
                    <td>{p.name}</td>
                    <td>
                      {v.color} / {v.size}
                    </td>
                    <td>{v.stock}</td>
                    <td>
                      <span
                        className={
                          "stock " +
                          (v.stock === 0
                            ? "out"
                            : v.stock <= 5
                              ? "low"
                              : "good")
                        }
                      >
                        {v.stock === 0
                          ? "Out of Stock"
                          : v.stock <= 5
                            ? "Low Stock"
                            : "In Stock"}
                      </span>
                    </td>
                    <td>
                      <div className="stockbuttons">
                        <button
                          aria-label="Remove one"
                          disabled={v.stock === 0}
                          onClick={() => adjustStock(p, v, -1)}
                        >
                          −
                        </button>
                        <button
                          aria-label="Add one"
                          onClick={() => adjustStock(p, v, 1)}
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            edit(p);
                            setTab("products");
                          }}
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}
      {tab === "orders" && (
        <OrderTable orders={orders} onStatus={changeStatus} />
      )}
      {tab === "customers" && (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || "—"}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => deleteCustomer(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === "sales" && (
        <>
          <div className="statgrid">
            <div className="panel">
              <p>Total non-cancelled sales</p>
              <h2>{money(stats?.revenue)}</h2>
            </div>
            <div className="panel">
              <p>Orders placed</p>
              <h2>{stats?.orders || 0}</h2>
            </div>
          </div>
          <h2>Sales by Day</h2>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sales</th>
                </tr>
              </thead>
              <tbody>
                {stats?.salesByDay.map((s) => (
                  <tr key={s.date}>
                    <td>{s.date}</td>
                    <td>{money(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
function OrderTable({ orders, onStatus }) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Items / Address</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>
                #{o._id.slice(-8)}
                <br />
                <small>{new Date(o.createdAt).toLocaleDateString()}</small>
              </td>
              <td>
                {o.user?.name || "Customer"}
                <br />
                {o.user?.email || ""}
              </td>
              <td>
                {o.items.map((i) => i.name + " × " + i.quantity).join(", ")}
                <br />
                <small>
                  {o.shippingAddress?.address} · {o.shippingAddress?.phone}
                </small>
              </td>
              <td>{money(o.total)}</td>
              <td>
                <select
                  value={o.status}
                  disabled={["Cancelled", "Delivered"].includes(o.status)}
                  onChange={(e) => onStatus(o, e.target.value)}
                >
                  {[
                    "Pending",
                    "Confirmed",
                    "Shipped",
                    "Delivered",
                    "Cancelled",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p>No orders yet.</p>}
    </div>
  );
}
function App() {
  return (
    <Provider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<Detail />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage register />} />
            <Route path="/admin/login" element={<AuthPage adminOnly />} />
            <Route
              path="/cart"
              element={
                <Protected>
                  <Cart />
                </Protected>
              }
            />
            <Route
              path="/checkout"
              element={
                <Protected>
                  <Checkout />
                </Protected>
              }
            />
            <Route
              path="/order-confirmation/:id"
              element={
                <Protected>
                  <Confirmation />
                </Protected>
              }
            />
            <Route
              path="/orders"
              element={
                <Protected>
                  <Orders />
                </Protected>
              }
            />
            <Route
              path="/profile"
              element={
                <Protected>
                  <Profile />
                </Protected>
              }
            />
            <Route
              path="/admin/*"
              element={
                <Protected admin>
                  <Admin />
                </Protected>
              }
            />
            <Route
              path="*"
              element={
                <div className="wrap pad">
                  <h1>Page not found</h1>
                  <Link to="/">Go home</Link>
                </div>
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);

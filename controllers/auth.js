import { supabase } from "../services/supabase.js";
import { hashPassword, comparePassword } from "../utils/hash.js";

// Register full user (all fields collected in frontend)
export async function registerUser(req, res) {
try {
const { name, lastname, phone, email, password, pin } = req.body;


// Basic validation
if (!name || !lastname || !email || !password) {
return res.status(400).json({ success: false, error: "Missing required fields" });
}

// Hash password and pin (pin optional)
const hashedPassword = await hashPassword(password);
const hashedPin = pin ? await hashPassword(pin) : null;


// Insert to supabase
const { data, error } = await supabase
.from("users")
.insert([{ name, 
    lastname, 
    phone, 
    email, 
    password: hashedPassword, 
    pin: hashedPin }])
.select("*")
.single();


if (error) {
// Unique constraint error on email
return res.status(400).json({ success: false, error: error.message });
}

// Do not return hashed password/pin in response
const user = { 
    id: data.id, 
    name: data.name, 
    lastname: data.lastname, 
    email: data.email, 
    phone: data.phone, 
    created_at: data.created_at 
    };


res.json({ success: true, user });
} catch (err) {
console.error("registerUser error:", err);
res.status(500).json({ success: false, error: "Internal server error" });
}
}


// Simple login by email + password (for completeness)
export async function loginUser(req, res) {
try {
const { email, password } = req.body;
if (!email || !password) return res.status(400).json({ success: false, error: "Email and password required" });


const { data, error } = await supabase
.from("users")
.select("*")
.eq("email", email)
.single();


if (error || !data) return res.status(401).json({ success: false, error: "Invalid credentials" });


const match = await comparePassword(password, data.password);
if (!match) return res.status(401).json({ success: false, error: "Invalid credentials" });


const user = { id: data.id, name: data.name, lastname: data.lastname, email: data.email };
res.json({ success: true, user });
} catch (err) {
console.error("loginUser error:", err);
res.status(500).json({ success: false, error: "Internal server error" });
}
}

// Signin email and password or phone and password
export async function loginUserPhoneOrPassword (req, res) {
    try {
        const {email, phone, password} = req.body

        if ((!email && !phone) || !password) {
        return res.status(400).json({
        success: false,
        error: "You must provide either phone and password OR email and password"
        });
        }

        if (email && phone) {
        return res.status(400).json({
        success: false,
        error: "You cannot provide both email and phone — choose one"
    });
    }

    let query = supabase.from("users").select("*").single();

    if (email) {
    query = query.eq("email", email);
    } else if (phone) {
    query = query.eq("phone", phone);
    }

    const { data, error } = await query;

    if (error || !data) {
    return res.status(401).json({
        success: false,
        error: "Invalid credentials",
    });
    }

    // ✅ Now check password
    if (data.password !== password) {
    return res.status(401).json({
        success: false,
        error: "Invalid credentials",
    });
    }

    const user = { 
        id: data.id, 
        name: data.name, 
        lastname: data.lastname, 
        email: data.email };
    res.json({ success: true, user });
    } catch (err) {
    console.error("loginUserPhoneOrPassword error:", err);
    res.status(500).json({ success: false, error: "Internal server error" });
    }
    }
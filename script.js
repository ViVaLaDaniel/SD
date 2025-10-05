// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------
// IMPORTANT: Replace these with your actual Supabase and Stripe keys.
// These are placeholders and will not work.
// You can get your keys from the Supabase and Stripe dashboards.

const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // e.g., 'https://your-project-id.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'; // The public "anon" key
const STRIPE_PUBLISHABLE_KEY = 'YOUR_STRIPE_PUBLISHABLE_KEY'; // The public "pk_test_..." key

// -----------------------------------------------------------------------------
// Initialize Clients
// -----------------------------------------------------------------------------
// Check if the placeholder keys have been replaced. If not, show an alert.
if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY' || STRIPE_PUBLISHABLE_KEY === 'YOUR_STRIPE_PUBLISHABLE_KEY') {
    alert('Please replace the placeholder API keys in script.js with your actual Supabase and Stripe keys.');
}

// Initialize the Supabase client
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Initialize the Stripe client
const stripe = Stripe(STRIPE_PUBLISHABLE_KEY);

// -----------------------------------------------------------------------------
// DOM Element References
// -----------------------------------------------------------------------------
const authContainer = document.getElementById('auth-container');
const userInfoSection = document.getElementById('user-info');
const userEmailElement = document.getElementById('user-email');
const logoutButton = document.getElementById('logout-button');
const productsSection = document.getElementById('products');
const ordersSection = document.getElementById('orders');
const orderList = document.getElementById('order-list');
const checkoutButtons = document.querySelectorAll('.checkout-button');

// -----------------------------------------------------------------------------
// Authentication Handling (Supabase)
// -----------------------------------------------------------------------------

// Function to set up the Supabase Auth UI
const setupAuthUI = () => {
    // This is a simplified example. For a real app, you might use Supabase's pre-built UI components
    // or create your own form to call supabase.auth.signInWithPassword() or signUp().
    // For this example, we'll simulate a login/logout flow.
    authContainer.innerHTML = `
        <p>Login to see your orders and purchase plans.</p>
        <!-- In a real app, you would have email/password inputs here -->
        <button id="login-button-dummy">Login (Dummy)</button>
    `;
    // Dummy login for demonstration
    document.getElementById('login-button-dummy').addEventListener('click', () => {
        // In a real app, you'd get email/password from a form
        // const { user, error } = await supabase.auth.signInWithPassword({ email, password });
        alert("This is a dummy login. In a real app, you would integrate Supabase's authentication UI or build your own login form.");
    });
};

// Function to update the UI based on the user's auth state
const updateUI = async (user) => {
    if (user) {
        // User is logged in
        authContainer.classList.add('hidden');
        userInfoSection.classList.remove('hidden');
        ordersSection.classList.remove('hidden');
        productsSection.style.display = 'block'; // Show products

        userEmailElement.textContent = user.email;
        await fetchOrders(user.id);
    } else {
        // User is logged out
        authContainer.classList.remove('hidden');
        userInfoSection.classList.add('hidden');
        ordersSection.classList.add('hidden');
        productsSection.style.display = 'block'; // Still show products

        userEmailElement.textContent = '';
        orderList.innerHTML = '<li>Login to see your past orders.</li>';
    }
};

// Listen for authentication state changes
supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user || null;
    updateUI(user);
});

// Handle logout
logoutButton.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('Error logging out:', error);
    }
});

// -----------------------------------------------------------------------------
// Stripe Checkout Integration
// -----------------------------------------------------------------------------

// Add event listeners to all "Choose Plan" buttons
checkoutButtons.forEach(button => {
    button.addEventListener('click', async (event) => {
        const user = supabase.auth.user();
        if (!user) {
            alert('Please log in before making a purchase.');
            return;
        }

        const productId = event.target.closest('.product-card').dataset.productId;

        // This is where you would call a serverless function (e.g., a Supabase Edge Function)
        // to create a Stripe Checkout session.
        // The client should NOT create the session directly for security reasons.
        // The function would take the product ID and user ID.

        // --- Example of calling a Supabase Function ---
        // const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        //     body: { productId: productId }
        // });
        // if (error) {
        //     console.error('Error creating checkout session:', error);
        //     alert('Could not create checkout session.');
        //     return;
        // }
        // const { sessionId } = data;
        // ---------------------------------------------

        // For this example, we'll simulate the redirect to Stripe Checkout.
        console.log(`Redirecting to Stripe Checkout for product: ${productId}`);
        alert(`This is a demo. In a real application, you would be redirected to Stripe to purchase product ID: ${productId}. This requires a backend (like a Supabase Function) to securely create the session.`);

        // --- This is the code you'd use with a real session ID ---
        // const { error: stripeError } = await stripe.redirectToCheckout({
        //     sessionId: sessionId
        // });
        // if (stripeError) {
        //     console.error('Stripe redirect error:', stripeError);
        // }
        // ---------------------------------------------------------
    });
});


// -----------------------------------------------------------------------------
// Order Management (Supabase Database)
// -----------------------------------------------------------------------------

// Fetches and displays orders for the logged-in user
const fetchOrders = async (userId) => {
    // Assumes you have a table named 'orders' with columns like 'id', 'user_id', 'product_name', 'created_at'
    const { data: orders, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching orders:', error);
        orderList.innerHTML = '<li>Could not fetch orders.</li>';
        return;
    }

    if (orders && orders.length > 0) {
        orderList.innerHTML = orders.map(order => `
            <li>
                <strong>Plan:</strong> ${order.product_name || 'N/A'} <br>
                <em>Ordered on: ${new Date(order.created_at).toLocaleDateString()}</em>
            </li>
        `).join('');
    } else {
        orderList.innerHTML = '<li>You have no past orders.</li>';
    }
};

// -----------------------------------------------------------------------------
// Initial Load
// -----------------------------------------------------------------------------

// Check the initial auth state when the page loads
const initializePage = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user || null;
    updateUI(user);
    if (!user) {
        setupAuthUI();
    }
};

// Run initialization
document.addEventListener('DOMContentLoaded', initializePage);
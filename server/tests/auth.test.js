
const request = require('supertest');
const app = require('../app');

describe('Authentication API', () => {
  const validUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Password123'
  };

  // Test 1: Successful registration
  test('registers a user and sets an HttpOnly cookie', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(validUser.email);
    expect(response.body.data.user.password).toBeUndefined();

    const cookies = response.headers['set-cookie'];

    expect(cookies).toBeDefined();
    expect(cookies.some((cookie) => cookie.includes('HttpOnly'))).toBe(true);
  });

  // Test 2: Duplicate email
  test('rejects registration with an existing email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(validUser);

    const response = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  // Test 3: Weak password
  test('rejects a weak registration password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        ...validUser,
        password: 'weak'
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
  });

  // Test 4: Incorrect login credentials
  test('rejects incorrect login credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(validUser);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: 'WrongPassword123'
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid email or password');
  });

  // Test 5: Accessing protected route without authentication
  test('rejects access to /me without a token', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authenticated');
  });

  // Test 6: Tampered JWT
  test('rejects a tampered JWT', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'token=invalid.tampered.token');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authenticated');
  });

  // Test 7: Complete authentication session
  test('supports login, session persistence and logout', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(validUser);

    const agent = request.agent(app);

    // Login
    const loginResponse = await agent
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: validUser.password
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.success).toBe(true);

    // Access current user using the stored cookie
    const meResponse = await agent
      .get('/api/auth/me');

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.user.email).toBe(validUser.email);

    // Logout
    const logoutResponse = await agent
      .post('/api/auth/logout');

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.message).toBe('Logged out');

    // Verify that the session cookie is cleared
    const afterLogoutResponse = await agent
      .get('/api/auth/me');

    expect(afterLogoutResponse.status).toBe(401);
  });
});

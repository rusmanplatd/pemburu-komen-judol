import { Link } from "react-router-dom";

export function DependenciesSetupDoc() {

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dependencies Setup</h1>

      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          This guide provides detailed instructions for setting up the external dependencies required by the Pemburu Komen Judol.
          Follow these steps to configure Google OAuth for YouTube API access and set up your PostgreSQL database.
        </p>
      </div>

      <div className="space-y-12">
        <section id="google-oauth-setup">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Google OAuth Setup</h2>

          <p className="mb-4">
            The platform requires access to the YouTube Data API through Google OAuth 2.0. Follow these steps to create and configure your Google Cloud project:
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Step 1: Create a Google Cloud Project</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Go to the <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">Google Cloud Console</a></li>
                <li>Click on the project dropdown at the top of the page</li>
                <li>Click <strong>New Project</strong></li>
                <li>Enter a project name (e.g., "Pemburu Komen Judol")</li>
                <li>Click <strong>Create</strong></li>
                <li>Wait for the project to be created, then select it from the dropdown</li>
              </ol>

              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/google-cloud-new-project.png" alt="Google Cloud - Create New Project" className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Step 2: Enable the YouTube Data API</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>In the Google Cloud Console, navigate to <strong>APIs & Services</strong> &gt; <strong>Library</strong></li>
                <li>Search for "YouTube Data API v3"</li>
                <li>Click on the API in the search results</li>
                <li>Click <strong>Enable</strong></li>
              </ol>

              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/youtube-api-enable.png" alt="Enabling YouTube Data API" className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Step 3: Configure OAuth Consent Screen</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Navigate to <strong>APIs & Services</strong> &gt; <strong>OAuth consent screen</strong></li>
                <li>Select <strong>External</strong> as the user type (unless you're using Google Workspace)</li>
                <li>Click <strong>Create</strong></li>
                <li>Fill in the required information:
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>App name: "Pemburu Komen Judol Platform"</li>
                    <li>User support email: Your email address</li>
                    <li>Developer contact information: Your email address</li>
                  </ul>
                </li>
                <li>Click <strong>Save and Continue</strong></li>
              </ol>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Step 4: Add Scopes</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>On the Scopes page, click <strong>Add or Remove Scopes</strong></li>
                <li>Select the following scopes:
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li><code className="bg-muted px-1 py-0.5 rounded text-sm">https://www.googleapis.com/auth/youtube.readonly</code> - To read YouTube data</li>
                    <li><code className="bg-muted px-1 py-0.5 rounded text-sm">https://www.googleapis.com/auth/youtube.force-ssl</code> - To perform actions on YouTube</li>
                  </ul>
                </li>
                <li>Click <strong>Update</strong></li>
                <li>Click <strong>Save and Continue</strong></li>
              </ol>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>Note:</strong> If you're in testing mode, you'll need to add test users on the Test Users page.
                  For production use, you'll need to go through the verification process.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Step 5: Create OAuth Client ID</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Navigate to <strong>APIs & Services</strong> &gt; <strong>Credentials</strong></li>
                <li>Click <strong>Create Credentials</strong> &gt; <strong>OAuth client ID</strong></li>
                <li>Select <strong>Web application</strong> as the application type</li>
                <li>Enter a name for the client (e.g., "Pemburu Komen Judol Client")</li>
                <li>Add authorized JavaScript origins:
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>For local development: <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:8080</code></li>
                    <li>For production: <code className="bg-muted px-1 py-0.5 rounded text-sm">https://your-domain.com</code></li>
                  </ul>
                </li>
                <li>Add authorized redirect URIs:
                  <ul className="list-disc list-inside ml-6 mt-2 space-y-1">
                    <li>For local development: <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:8080/api/auth/google/callback</code></li>
                    <li>For production: <code className="bg-muted px-1 py-0.5 rounded text-sm">https://your-domain.com/api/auth/google/callback</code></li>
                  </ul>
                </li>
                <li>Click <strong>Create</strong></li>
              </ol>

              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/oauth-client-creation.png" alt="Creating OAuth Client ID" className="rounded-md shadow-sm border border-border mx-auto" />
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Step 6: Save Client Credentials</h3>
              <p className="mb-3">After creating the client ID, you'll see a modal with your client ID and client secret:</p>
              <ol className="list-decimal list-inside space-y-2">
                <li>Copy the <strong>Client ID</strong> and <strong>Client Secret</strong></li>
                <li>Save these values securely; you'll need them for the application configuration</li>
              </ol>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 my-4">
                <p className="text-sm">
                  <strong>Important:</strong> Never commit these credentials to version control. Always store them in environment variables or a secure configuration file.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="postgresql-database-setup">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">PostgreSQL Database Setup</h2>

          <p className="mb-4">
            The platform requires a PostgreSQL database to store user data, video information, and comment analytics.
            You can either set up a local PostgreSQL server or use a cloud-based solution like Supabase.
          </p>

          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-medium mb-3">Option 1: Local PostgreSQL Installation</h3>

              <div className="mb-6">
                <h4 className="font-medium mb-2">Ubuntu/Debian</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Install PostgreSQL<br />
                    sudo apt update<br />
                    sudo apt install postgresql postgresql-contrib<br /><br />

                    # Start and enable the service<br />
                    sudo systemctl start postgresql<br />
                    sudo systemctl enable postgresql
                  </code>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-medium mb-2">macOS</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Install PostgreSQL using Homebrew<br />
                    brew install postgresql<br /><br />

                    # Start the service<br />
                    brew services start postgresql
                  </code>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-medium mb-2">Windows</h4>
                <ol className="list-decimal list-inside space-y-2">
                  <li>Download the PostgreSQL installer from the <a href="https://www.postgresql.org/download/windows/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">official website</a></li>
                  <li>Run the installer and follow the installation wizard</li>
                  <li>Remember the password you set for the postgres user</li>
                  <li>Complete the installation with the default options</li>
                </ol>
              </div>

              <div>
                <h4 className="font-medium mb-2">Creating the Database and User</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                  <code className="text-sm">
                    # Access PostgreSQL<br />
                    sudo -u postgres psql<br /><br />

                    # In the PostgreSQL prompt, run:<br />
                    CREATE DATABASE pemburu_komen_judol;<br />
                    CREATE USER ytadmin WITH ENCRYPTED PASSWORD 'your_secure_password';<br />
                    GRANT ALL PRIVILEGES ON DATABASE pemburu_komen_judol TO ytadmin;<br />
                    \q
                  </code>
                </div>

                <p className="mb-3">For Windows, use pgAdmin or the psql command line tool that comes with the PostgreSQL installation.</p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Option 2: Supabase Setup</h3>
              <p className="mb-3">
                <a href="https://supabase.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">Supabase</a> is a cloud-based PostgreSQL service that provides a user-friendly interface and additional features.
              </p>

              <ol className="list-decimal list-inside space-y-2">
                <li>Go to <a href="https://supabase.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">Supabase</a> and sign up for an account</li>
                <li>Click <strong>New Project</strong></li>
                <li>Enter a name for your project</li>
                <li>Set a secure database password</li>
                <li>Choose a region close to your users</li>
                <li>Click <strong>Create New Project</strong></li>
                <li>Wait for the project to be created (this may take a few minutes)</li>
              </ol>

              <div className="bg-muted rounded-md p-4 my-4">
                <img src="/docs/supabase-new-project.png" alt="Creating a Supabase Project" className="rounded-md shadow-sm border border-border mx-auto" />
              </div>

              <p className="mb-3">After the project is created:</p>
              <ol className="list-decimal list-inside space-y-2">
                <li>Go to the <strong>Settings</strong> section in the sidebar</li>
                <li>Click on <strong>Database</strong></li>
                <li>Find your connection string under <strong>Connection Pooling</strong> or <strong>Connection String</strong></li>
                <li>Copy the connection string; it should look like:
                  <div className="bg-muted rounded-md p-2 my-2">
                    <code className="text-sm">postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres</code>
                  </div>
                </li>
                <li>Replace <code className="bg-muted px-1 py-0.5 rounded text-sm">[YOUR-PASSWORD]</code> with your database password</li>
              </ol>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Initializing the Database Schema</h3>
              <p className="mb-3">After setting up your PostgreSQL database, you need to initialize the schema:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # For local PostgreSQL<br />
                  cd server<br />
                  psql -U ytadmin -d pemburu_komen_judol -f database/migrations/001_initial_schema.sql<br /><br />

                  # For Supabase or remote PostgreSQL<br />
                  # Replace the connection string with your own<br />
                  psql "postgresql://postgres:password@db.project-id.supabase.co:5432/postgres" -f database/migrations/001_initial_schema.sql
                </code>
              </div>

              <p className="mb-3">Alternatively, you can use the migration functionality built into the application:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Set the DATABASE_URL environment variable<br />
                  export DATABASE_URL="postgresql://ytadmin:your_secure_password@localhost:5432/pemburu_komen_judol"<br /><br />

                  # Run the application with the migrate flag<br />
                  ./pemburu-komen-judol --migrate
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="environment-configuration">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Environment Configuration</h2>

          <p className="mb-4">
            After setting up Google OAuth and your PostgreSQL database, you need to configure the application's environment variables:
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Backend Environment Variables</h3>
              <p className="mb-3">Create a <code className="bg-muted px-1 py-0.5 rounded text-sm">.env</code> file in the server directory:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Server configuration<br />
                  PORT=8080<br />
                  ENVIRONMENT=development  # or production<br />
                  LOG_LEVEL=info<br /><br />

                  # Database configuration<br />
                  DATABASE_URL=postgresql://ytadmin:your_secure_password@localhost:5432/pemburu_komen_judol<br /><br />

                  # Google OAuth configuration<br />
                  GOOGLE_CLIENT_ID=your_client_id<br />
                  GOOGLE_CLIENT_SECRET=your_client_secret<br />
                  REDIRECT_URL=http://localhost:8080/api/auth/google/callback<br /><br />

                  # JWT configuration<br />
                  JWT_SECRET=your_random_64_characters_jwt_secret<br />
                  JWT_EXPIRATION=24h
                </code>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 mb-3">
                <p className="text-sm">
                  <strong>Important:</strong> Generate a secure random string for JWT_SECRET. You can use a command like:
                </p>
                <div className="bg-muted rounded-md p-2 mt-2">
                  <code className="text-sm">openssl rand -hex 32</code>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Frontend Environment Variables</h3>
              <p className="mb-3">Create a <code className="bg-muted px-1 py-0.5 rounded text-sm">.env.local</code> file in the client directory:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # API URL<br />
                  VITE_API_URL=http://localhost:8080/api<br /><br />

                  # Feature flags (optional)<br />
                  VITE_ENABLE_ANALYTICS=true<br />
                  VITE_ENABLE_DARK_MODE=true
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="verification">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Verifying Your Setup</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Testing the Database Connection</h3>
              <p className="mb-3">You can verify your database connection by running:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  cd server<br />
                  go run cmd/logtest/main.go --test-db
                </code>
              </div>

              <p className="mb-3">If successful, you should see a message confirming the database connection.</p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Testing the Google OAuth Configuration</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Start the application:
                  <div className="bg-muted rounded-md p-2 my-2">
                    <code className="text-sm">cd server && ./pemburu-komen-judol</code>
                  </div>
                </li>
                <li>Open your browser and navigate to <code className="bg-muted px-1 py-0.5 rounded text-sm">http://localhost:8080</code></li>
                <li>Click the "Login with Google" button</li>
                <li>You should be redirected to Google's authentication page</li>
                <li>After authenticating, you should be redirected back to the application</li>
              </ol>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4">
              <p className="text-sm">
                <strong>Troubleshooting:</strong> If you encounter any issues, check the application logs for error messages.
                Common problems include incorrect OAuth credentials, database connection issues, or missing environment variables.
              </p>
            </div>
          </div>
        </section>

        <section id="next-steps">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Next Steps</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">Installation Guide</h3>
              <p className="mb-3">Now that you've set up the dependencies, follow the installation guide to complete the setup:</p>
              <div className="mt-4">
                <Link to="/docs/installation-guide" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  View Installation Guide →
                </Link>
              </div>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">User Guide</h3>
              <p className="mb-3">Learn how to use the platform's features and functionality:</p>
              <div className="mt-4">
                <Link to="/docs/user-guide" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  View User Guide →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default DependenciesSetupDoc;

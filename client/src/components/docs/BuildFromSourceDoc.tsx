import { Link } from "react-router-dom";

export function BuildFromSourceDoc() {

  return (
    <div className="prose prose-sm md:prose-base lg:prose-lg dark:prose-invert mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Building from Source</h1>

      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <p className="lead text-lg">
          This guide provides detailed instructions for building the Pemburu Komen Judol from source code.
          Building from source gives you full control over the application and allows you to customize it to your specific needs.
        </p>
      </div>

      <div className="space-y-12">
        <section id="prerequisites">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Prerequisites</h2>

          <p className="mb-4">Before you begin, ensure you have the following tools and dependencies installed:</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">Required Tools</h3>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Git</strong> (2.40+) - Version control system</li>
                <li><strong>Go</strong> (1.22+) - For backend development</li>
                <li><strong>Node.js</strong> (20+) and npm/yarn - For frontend development</li>
                <li><strong>PostgreSQL</strong> (16+) - Database server</li>
              </ul>
            </div>

            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border">
              <h3 className="text-xl font-medium mb-3">External Services</h3>
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Google Developer Account</strong> with YouTube Data API enabled</li>
                <li><strong>OAuth 2.0 Client ID</strong> for authentication</li>
              </ul>
              <div className="mt-4">
                <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors text-sm font-medium">
                  View Dependencies Setup Guide →
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Installation Instructions</h3>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Git</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Linux (Debian/Ubuntu)<br/>
                    sudo apt update<br/>
                    sudo apt install git<br/><br/>

                    # macOS (using Homebrew)<br/>
                    brew install git<br/><br/>

                    # Windows<br/>
                    # Download and install from https://git-scm.com/download/win
                  </code>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Go</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Linux (Debian/Ubuntu)<br/>
                    sudo apt update<br/>
                    sudo apt install golang-go<br/><br/>

                    # Or install the latest version<br/>
                    wget https://golang.org/dl/go1.22.1.linux-amd64.tar.gz<br/>
                    sudo tar -C /usr/local -xzf go1.22.1.linux-amd64.tar.gz<br/>
                    echo 'export PATH=$PATH:/usr/local/go/bin' &gt;&gt; ~/.profile<br/>
                    source ~/.profile<br/><br/>

                    # macOS (using Homebrew)<br/>
                    brew install go<br/><br/>

                    # Windows<br/>
                    # Download and install from https://golang.org/dl/
                  </code>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Node.js and npm</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Linux (Debian/Ubuntu) - Using NVM (recommended)<br/>
                    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash<br/>
                    source ~/.bashrc<br/>
                    nvm install 20<br/>
                    nvm use 20<br/><br/>

                    # Or using apt (not recommended for latest versions)<br/>
                    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -<br/>
                    sudo apt install -y nodejs<br/><br/>

                    # macOS (using Homebrew)<br/>
                    brew install node@20<br/><br/>

                    # Windows<br/>
                    # Download and install from https://nodejs.org/
                  </code>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">PostgreSQL</h4>
                <div className="bg-muted rounded-md p-4 overflow-x-auto">
                  <code className="text-sm">
                    # Linux (Debian/Ubuntu)<br/>
                    # Add PostgreSQL official repository for latest version<br/>
                    sudo sh -c 'echo "deb https://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" &gt; /etc/apt/sources.list.d/pgdg.list'<br/>
                    wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -<br/>
                    sudo apt update<br/>
                    sudo apt install postgresql-16 postgresql-contrib-16<br/><br/>

                    # macOS (using Homebrew)<br/>
                    brew install postgresql@16<br/>
                    brew services start postgresql@16<br/><br/>

                    # Windows<br/>
                    # Download and install from https://www.postgresql.org/download/windows/
                  </code>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="getting-the-source-code">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Getting the Source Code</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Clone the Repository</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  git clone https://github.com/rusman-plat-d/pemburu-komen-judol.git<br/>
                  cd pemburu-komen-judol
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Select the Branch</h3>
              <p className="mb-3">Choose the appropriate branch based on your needs:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # For the stable release<br/>
                  git checkout main<br/><br/>

                  # For the development version<br/>
                  git checkout develop
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="backend-setup">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Backend Setup</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Go Environment</h3>
              <p className="mb-3">Navigate to the server directory and download the required Go packages:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  cd server<br/>
                  go mod download<br/>
                  go mod tidy
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Database Setup</h3>
              <p className="mb-3">Create the PostgreSQL database and user:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Access PostgreSQL<br/>
                  sudo -u postgres psql<br/><br/>

                  # In the PostgreSQL prompt, run:<br/>
                  CREATE DATABASE pemburu_komen_judol;<br/>
                  CREATE USER ytadmin WITH ENCRYPTED PASSWORD 'your_secure_password';<br/>
                  GRANT ALL PRIVILEGES ON DATABASE pemburu_komen_judol TO ytadmin;<br/>
                  \q
                </code>
              </div>

              <p className="mb-3">Initialize the database schema using migrations:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Apply all migrations<br/>
                  cd server<br/>
                  go run cmd/app/migrations.go up
                </code>
              </div>
              <p className="text-sm text-muted-foreground mt-2">Note: The migration command may vary depending on your specific setup.</p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Backend Configuration</h3>
              <p className="mb-3">Create and configure the environment file:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Copy the example environment file<br/>
                  cp .env.example .env<br/><br/>

                  # Edit the environment file with your preferred editor<br/>
                  nano .env  # or use any text editor
                </code>
              </div>

              <p className="mb-3">Update the following values in the .env file:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  PORT=8080<br/>
                  DATABASE_URL=postgres://ytadmin:your_secure_password@localhost:5432/pemburu_komen_judol<br/>
                  GOOGLE_CLIENT_ID=your_client_id<br/>
                  GOOGLE_CLIENT_SECRET=your_client_secret<br/>
                  REDIRECT_URL=http://localhost:8080/api/auth/google/callback<br/>
                  JWT_SECRET=your_random_64_characters_jwt_secret<br/>
                  LOG_LEVEL=info<br/>
                  ENVIRONMENT=development
                </code>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4 mb-3">
                <p className="text-sm">
                  <strong>Note:</strong> You'll need to set up Google OAuth credentials and a PostgreSQL database.
                  See the <Link to="/docs/dependencies-setup" className="text-blue-500 hover:text-blue-700 transition-colors">Dependencies Setup Guide</Link> for detailed instructions.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Building the Backend</h3>
              <p className="mb-3">Compile the Go application:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Build the application<br/>
                  go build -o pemburu-komen-judol ./cmd/server
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Running Tests</h3>
              <p className="mb-3">It's a good practice to run tests to ensure the codebase is working correctly:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Run all tests<br/>
                  go test -v ./...<br/><br/>

                  # Run tests for a specific package<br/>
                  go test -v ./internal/services/
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="frontend-setup">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Frontend Setup</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Installing Dependencies</h3>
              <p className="mb-3">Navigate to the client directory and install the required packages:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  cd client<br/>
                  npm install<br/>
                  # Or if you prefer yarn<br/>
                  yarn install
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Frontend Configuration</h3>
              <p className="mb-3">Create a .env file in the client directory:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  cd client<br/>
                  cp .env.example .env.local
                </code>
              </div>

              <p className="mb-3">Update the following values in the .env.local file:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  VITE_API_URL=http://localhost:8080/api<br/>
                  VITE_GOOGLE_CLIENT_ID=your_client_id
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Building the Frontend</h3>
              <p className="mb-3">For development mode:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Using npm<br/>
                  npm run dev<br/><br/>

                  # Or using yarn<br/>
                  yarn dev
                </code>
              </div>

              <p className="mb-3">For production mode:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Using npm<br/>
                  npm run build<br/><br/>

                  # Or using yarn<br/>
                  yarn build
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="running-the-application">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Running the Application</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Development Mode</h3>
              <p className="mb-3">For local development, run both the frontend and backend servers:</p>

              <ol className="list-decimal list-inside space-y-3">
                <li>
                  Start the backend server:
                  <div className="bg-muted rounded-md p-4 overflow-x-auto mt-2 mb-3">
                    <code className="text-sm">
                      cd server<br/>
                      go run cmd/server/main.go
                    </code>
                  </div>
                </li>

                <li>
                  In a separate terminal, start the frontend development server:
                  <div className="bg-muted rounded-md p-4 overflow-x-auto mt-2 mb-3">
                    <code className="text-sm">
                      cd client<br/>
                      npm run dev # or yarn dev
                    </code>
                  </div>
                </li>
              </ol>

              <p className="mt-3">
                The development server will be available at <code className="bg-muted px-1 py-0.5 rounded">http://localhost:5173</code> (or whatever port Vite defaults to)
              </p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Production Mode</h3>
              <p className="mb-3">For production deployment:</p>

              <ol className="list-decimal list-inside space-y-3">
                <li>
                  Build the frontend:
                  <div className="bg-muted rounded-md p-4 overflow-x-auto mt-2 mb-3">
                    <code className="text-sm">
                      cd client<br/>
                      npm run build # or yarn build
                    </code>
                  </div>
                </li>

                <li>
                  Copy the frontend build to the server's static directory:
                  <div className="bg-muted rounded-md p-4 overflow-x-auto mt-2 mb-3">
                    <code className="text-sm">
                      cp -r client/dist/* server/cmd/static/public/
                    </code>
                  </div>
                </li>

                <li>
                  Build and run the server:
                  <div className="bg-muted rounded-md p-4 overflow-x-auto mt-2 mb-3">
                    <code className="text-sm">
                      cd server<br/>
                      go build -o pemburu-komen-judol ./cmd/server<br/>
                      ./pemburu-komen-judol
                    </code>
                  </div>
                </li>
              </ol>

              <p className="mt-3">
                The production server will be available at <code className="bg-muted px-1 py-0.5 rounded">http://localhost:8080</code> (or the port you configured)
              </p>
            </div>
          </div>
        </section>

        <section id="docker-deployment">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Docker Deployment</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium mb-3">Prerequisites</h3>
              <p className="mb-3">Ensure you have Docker and Docker Compose installed:</p>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Install Docker on Ubuntu<br/>
                  curl -fsSL https://get.docker.com -o get-docker.sh<br/>
                  sudo sh get-docker.sh<br/><br/>

                  # Install Docker Compose<br/>
                  sudo apt install docker-compose-plugin
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Building and Running with Docker Compose</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Build and start all services<br/>
                  docker compose up -d --build
                </code>
              </div>

              <p className="mt-3">
                The application will be available at <code className="bg-muted px-1 py-0.5 rounded">http://localhost:8080</code>
              </p>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Manual Docker Build</h3>

              <div className="bg-muted rounded-md p-4 overflow-x-auto mb-3">
                <code className="text-sm">
                  # Build backend<br/>
                  cd server<br/>
                  docker build -t pemburu-komen-judol-backend .<br/><br/>

                  # Build frontend<br/>
                  cd client<br/>
                  docker build -t pemburu-komen-judol-frontend .<br/><br/>

                  # Run the containers<br/>
                  docker run -d -p 8080:8080 --name backend pemburu-komen-judol-backend<br/>
                  docker run -d -p 5173:5173 --name frontend pemburu-komen-judol-frontend
                </code>
              </div>
            </div>
          </div>
        </section>

        <section id="troubleshooting">
          <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Troubleshooting</h2>

          <div className="space-y-6">
            <div className="bg-card/50 rounded-xl p-6 shadow-sm border border-border mb-4">
              <h3 className="text-xl font-medium mb-3">Common Issues</h3>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Database Connection Issues</h4>
                  <p className="mb-2">If you're having trouble connecting to the database:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Ensure PostgreSQL is running: <code className="bg-muted px-1 py-0.5 rounded">sudo systemctl status postgresql</code></li>
                    <li>Verify database credentials in your .env file</li>
                    <li>Check PostgreSQL logs: <code className="bg-muted px-1 py-0.5 rounded">sudo tail -f /var/log/postgresql/postgresql-16-main.log</code></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">API Connection Issues</h4>
                  <p className="mb-2">If the frontend cannot connect to the backend API:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Verify the API URL in client/.env.local</li>
                    <li>Check that the backend server is running</li>
                    <li>Look for CORS issues in the browser console</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Google OAuth Issues</h4>
                  <p className="mb-2">If authentication is not working:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Verify your Google API credentials</li>
                    <li>Make sure the redirect URL in Google Console matches your application</li>
                    <li>Check that the correct scopes are enabled for the YouTube API</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium mb-3">Getting Help</h3>
              <p className="mb-3">
                If you continue to experience issues, please:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Check the <a href="https://github.com/rusman-plat-d/pemburu-komen-judol/issues" className="text-blue-500 hover:text-blue-700 transition-colors">GitHub Issues</a> page for similar problems</li>
                <li>Open a new issue with detailed information about your setup and the problem</li>
                <li>Join our community discussion forums for help from other users</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default BuildFromSourceDoc;

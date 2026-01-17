import os

def create_react_folder_structure():
    # Define folders to create
    folders = [
        "src",
        "src/api",
        "src/assets",
        "src/assets/images",
        "src/assets/styles",
        "src/components",
        "src/components/UI",
        "src/components/Shared",
        "src/context",
        "src/hooks",
        "src/layouts",
        "src/pages",
        "src/pages/Auth",
        "src/pages/Admin",
        "src/pages/Studio",
        "src/pages/Logistics",
        "src/routes",
        "src/utils"
    ]
    
    # Create folders
    for folder in folders:
        os.makedirs(folder, exist_ok=True)
        print(f"Created folder: {folder}")
    
    # Define files to create
    files = [
        # API files
        "src/api/axios.js",
        "src/api/auth.js",
        "src/api/products.js",
        "src/api/studio.js",
        
        # Components (empty folders only, no specific files mentioned)
        
        # Context files
        "src/context/AuthContext.jsx",
        "src/context/ProductContext.jsx",
        
        # Hooks files
        "src/hooks/useStaff.js",
        "src/hooks/useProduct.js",
        
        # Layout files
        "src/layouts/AdminLayout.jsx",
        "src/layouts/StudioLayout.jsx",
        "src/layouts/AuthLayout.jsx",
        
        # Pages files
        "src/pages/Auth/LoginPage.jsx",
        "src/pages/Admin/Dashboard.jsx",
        "src/pages/Admin/StaffManagement.jsx",
        "src/pages/Studio/PhotoUpload.jsx",
        "src/pages/Studio/QCReview.jsx",
        "src/pages/Logistics/ZoneManagement.jsx",
        
        # Routes files
        "src/routes/AppRoutes.jsx",
        "src/routes/PrivateRoute.jsx",
        
        # Utils files
        "src/utils/formatters.js",
        "src/utils/constants.js",
        
        # Main app file
        "src/App.jsx"
    ]
    
    # Create empty files
    for file in files:
        with open(file, 'w') as f:
            pass  # Create empty file
        print(f"Created file: {file}")
    
    # Also create package.json and other root files
    root_files = [
        "package.json",
        "README.md",
        ".gitignore",
        "index.html"
    ]
    
    for file in root_files:
        with open(file, 'w') as f:
            pass
        print(f"Created root file: {file}")
    
    print("\n✅ React project structure created successfully!")
    print("\nNote: This creates empty files. You'll need to:")
    print("1. Run 'npm init' or 'npm create vite@latest .' to initialize the project")
    print("2. Install dependencies: npm install react react-dom axios")
    print("3. Add your code to the created files")

if __name__ == "__main__":
    create_react_folder_structure()
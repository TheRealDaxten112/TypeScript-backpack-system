const fs = require("fs");
const path = require("path");

const SYSTEMS_PATH = "out/systems";
const SRC_SYSTEMS_PATH = "src/systems";
const PROJECT_PATH = "default.project.json";

const SERVER_IMPORTS_PATH = "src/server/generatedSystems.ts";
const CLIENT_IMPORTS_PATH = "src/client/generatedSystems.ts";

const VALID_SIDES = [
    "client",
    "server",
    "shared",
];

const ENTRYPOINTS = [
    "service",
    "controller",
    "component",
];

const project = JSON.parse(
    fs.readFileSync(PROJECT_PATH, "utf8")
);

const serverImports = [];
const clientImports = [];

function createSystemTree(projectFolder, systemName, folderPath) {
    projectFolder[systemName] = {
        "$path": folderPath.replaceAll("\\", "/"),
    };
}

function findEntrypoints(folder) {
    if (!fs.existsSync(folder)) return [];

    const files = [];

    function walk(current) {
        const entries = fs.readdirSync(current, {
            withFileTypes: true,
        });

        for (const entry of entries) {
            const full = path.join(current, entry.name);

            if (entry.isDirectory()) {
                walk(full);
            } else if (
                entry.isFile() &&
                (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))
            ) {
                const name = path.parse(entry.name).name.toLowerCase();

                if (
                    ENTRYPOINTS.some(suffix => name.endsWith(suffix))
                ) {
                    files.push(full);
                }
            }
        }
    }

    walk(folder);

    return files;
}

function loadSystems() {
    if (!fs.existsSync(SYSTEMS_PATH)) {
        throw new Error(
            `Systems folder not found: ${SYSTEMS_PATH}`
        );
    }

    const systems = fs.readdirSync(
        SYSTEMS_PATH,
        {
            withFileTypes: true,
        }
    );

    for (const system of systems) {
        if (!system.isDirectory()) continue;

        const systemName = system.name;
        const systemPath = path.join(
            SYSTEMS_PATH,
            systemName
        );

        const srcSystemPath = path.join(
            SRC_SYSTEMS_PATH,
            systemName
        );

        const sides = fs.readdirSync(systemPath, {
            withFileTypes: true,
        });

        for (const sideFolder of sides) {
            if (!sideFolder.isDirectory()) continue;

            const side = sideFolder.name;

            if (!VALID_SIDES.includes(side)) continue;

            const sidePath = path.join(
                systemPath,
                side
            );

            switch (side) {
                case "client":
                    createSystemTree(
                        project.tree.StarterPlayer
                            .StarterPlayerScripts
                            .systems,
                        systemName,
                        sidePath
                    );

                    for (const file of findEntrypoints(path.join(srcSystemPath, "client"))) {
                        const relative = path
                            .relative("src", file)
                            .replace(/\\/g, "/")
                            .replace(/\.tsx?$/, "");

                        clientImports.push(
                            `import "${relative}";`
                        );
                    }

                    break;

                case "server":
                    createSystemTree(
                        project.tree.ServerScriptService
                            .systems,
                        systemName,
                        sidePath
                    );

                    for (const file of findEntrypoints(path.join(srcSystemPath, "server"))) {
                        const relative = path
                            .relative("src", file)
                            .replace(/\\/g, "/")
                            .replace(/\.tsx?$/, "");

                        serverImports.push(
                            `import "${relative}";`
                        );
                    }

                    break;

                case "shared":
                    createSystemTree(
                        project.tree.ReplicatedStorage
                            .systems,
                        systemName,
                        sidePath
                    );

                    break;
            }
        }
    }
}

loadSystems();

fs.writeFileSync(
    PROJECT_PATH,
    JSON.stringify(project, null, 4)
);

fs.writeFileSync(
    SERVER_IMPORTS_PATH,
    `// Auto-generated. Do not edit.\n\n${serverImports.join("\n")}\n`
);

fs.writeFileSync(
    CLIENT_IMPORTS_PATH,
    `// Auto-generated. Do not edit.\n\n${clientImports.join("\n")}\n`
);
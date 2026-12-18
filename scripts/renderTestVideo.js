
require("dotenv").config();

const {
    createMovie,
    waitForMovie,
    downloadMovie
} = require("../services/json2VideoRenderService");

// Existing uploaded media URLs
const MEDIA = {
    schwabAudio:
        "https://media.json2video.com/uxCtuYSDn8/files/promotional-audio/schwab_intro.wav",

    firmAudio:
        "https://media.json2video.com/uxCtuYSDn8/files/promotional-audio/firm_1.wav",

    officeBuilding:
        "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/office-building.mp4",

    financialAdvisor:
        "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/project1_financial-advisor.mp4"
};

const movieData = {
    resolution: "full-hd",
    quality: "high",

    scenes: [

        // SCENE 1: CHARLES SCHWAB INTRODUCTION
        {
            elements: [
                {
                    type: "video",
                    src: MEDIA.officeBuilding,
                    duration: -2,
                    loop: -1,
                    muted: true,
                    resize: "cover",
                    position: "center-center"
                },
                {
                    type: "text",
                    text: "CHARLES SCHWAB",
                    duration: -2,
                    style: "001",
                    settings: {
                        "font-family": "Montserrat",
                        "font-size": "76px",
                        "font-weight": "700",
                        "color": "#FFFFFF",
                        "text-align": "center",
                        "text-shadow": "2px 2px 8px #000000"
                    }
                },
                {
                    type: "audio",
                    src: MEDIA.schwabAudio,
                    duration: -1,
                    volume: 1
                }
            ]
        },

        // SCENE 2: FIRM INTRODUCTION
        {
            elements: [
                {
                    type: "video",
                    src: MEDIA.financialAdvisor,
                    duration: -2,
                    loop: -1,
                    muted: true,
                    resize: "cover",
                    position: "center-center"
                },
                {
                    type: "text",
                    text: "FIRM INTRODUCTION",
                    duration: -2,
                    style: "001",
                    settings: {
                        "font-family": "Montserrat",
                        "font-size": "68px",
                        "font-weight": "700",
                        "color": "#FFFFFF",
                        "text-align": "center",
                        "text-shadow": "2px 2px 8px #000000"
                    }
                },
                {
                    type: "audio",
                    src: MEDIA.firmAudio,
                    duration: -1,
                    volume: 1
                }
            ]
        }
    ]
};

async function renderTestVideo() {
    try {
        console.log("\nStarting promotional video generation...\n");

        const projectId = await createMovie(movieData);

        console.log("\nWaiting for video rendering...\n");

        const movie = await waitForMovie(projectId);

        console.log("\n========== RENDER RESULT ==========");
        console.log("Video URL:", movie.url);
        console.log("Duration:", movie.duration);
        console.log("Resolution:", movie.width, "x", movie.height);

        const savedPath = await downloadMovie(
            movie.url,
            "schwab_firm_test.mp4"
        );

        console.log("\nVideo successfully generated!");
        console.log("Local file:", savedPath);

    } catch (error) {
        console.error("\nVideo generation failed:", error.message);
    }
}

renderTestVideo();

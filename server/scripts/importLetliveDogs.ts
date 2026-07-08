import "dotenv/config"
import fs from "fs"
import path from "path"
import mongoose from "mongoose"
import sharp from "sharp"
import DogModel from "../models/dog.model"

const UPLOADS_DIR = path.join(__dirname, "../uploads/letlive")
const IMPORTS_DIR = path.join(__dirname, "../imports/letlive")

const MAX_EDGE = 1600
const JPEG_QUALITY = 82

const ORG_WEBSITE = "https://www.letlive.org.il/?post_type=pet"

const ORG_CONTACT = {
    contactName: "תנו לחיות לחיות",
    contactTel: "*3703",
    location: "כניסה לכפר רות",
    isOrganization: true,
    organizationWebsite: ORG_WEBSITE,
}

const ORG_DOG_FIELDS = {
    vaccinated: null,
    sterilized: null,
}

const LETLIVE_DOGS = [
    {
        sourceFile: "dog2.jpeg",
        uploadName: "letlive-lav.jpeg",
        name: "לאב",
        description:
            "לאב הכלבלב שיש לו חיוך שממלא פריים ולב שמספיק לאלבום שלם.\nנכון, בדקות הראשונות הוא פותח את המפגש מאחורי הסורגים, בווליום גבוה של נביחות, אבל תנו לשיר הראשון להסתיים ותקבלו כלב עדין, מתכרבל ומתפנק בלי סוף, טוב לב ומלא אהבה שרק מחכה לצאת כבר לסיבוב ההופעות האחרון שלו, בבית אחד, עם האנשים שלו, לתמיד.\nתגיעו להכיר את לאב ותישארו לפחות עד הפזמון. הוא מחכה כבר שנים לזכות באהבה לתמיד.\nלאב בן 9, הוא לוקח חלק בפרויקט #אומנהלחיים אימוץ ללא עלות עבור הכלבים המבוגרים שלנו, כולל טיפולים רפואיים, בהתאם לגילו — עלינו, ו-2 שקי מזון מתנת אורבן צ'ויס.",
        age: 9,
        male: true,
        puppy: false,
        size: "medium" as const,
        trained: true,
    },
    {
        sourceFile: "dog1.jpeg",
        uploadName: "letlive-buddy.jpeg",
        name: "באדי",
        description:
            "באדי נתפס באמצע משימה חשובה במיוחד: לבדוק מי הגיע, לאן הולכים, ואם במקרה יש שם חטיף. הוא גורון סקרן, מצחיק ומלא ביטחון, כזה שנכנס לחיים בקפיצה קטנה ומיד הופך להיות מרכז העניינים. עם באדי בבית יהיו טיולים, משחקים, צחוקים והמון רגעים שאי אפשר להישאר בהם אדישים. עכשיו הוא מחפש משפחה שתיתן לכל השמחה הזאת מקום קבוע בבית. באדי בן 5 חודשים.",
        age: 5,
        male: true,
        puppy: true,
        size: "small" as const,
        trained: false,
    },
    {
        // dog3 = כלב לבן בחצר
        sourceFile: "dog3.jpg",
        uploadName: "letlive-sheleg-v2.jpg",
        name: "שלג",
        description:
            "שלג הוא כלב שאוהב קרוב. להישען, להתכרבל, להניח את הראש לידכם ולהרגיש שהוא שוב חלק ממישהו. כל החום והאהבה שיש בו מחכים כבר יותר מדי זמן לצאת מהכלוב ולהיכנס הביתה.\nבהתחלה הוא עוד שומר קצת מרחק, כאילו מוודא שהלב שמולו באמת בטוח. ואז הוא מתקרב, נשען, מבקש עוד ליטוף ועוד רגע ביחד, והופך לכלב הכי מתוק, מחבק ואוהב שאפשר לבקש. פעם כבר ויתרו עליו כשנולד תינוק, אבל הלב שלו עדיין רוצה להאמין שאפשר גם אחרת. שלג בן 5, עדין, מתוק ומלא אהבה, מחכה לאנשים שיחבקו אותו חזק ולא ישחררו.",
        age: 5,
        male: true,
        puppy: false,
        size: "medium" as const,
        trained: true,
    },
    {
        // dog4 = כלב שחור-לבן עם רצועה
        sourceFile: "dog4.jpg",
        uploadName: "letlive-maya-v2.jpg",
        name: "מאיה",
        description:
            "מאיה המהממת חייתה 3 שנים בבית עד שהעבירו דירה והשאירו אותה מאחור. עכשיו, עם לב שבור וצורך באהבה, היא רק מבקשת שלא תעזבו שוב. מסתדרת עם כלבים, חתולים וילדים, העיקר שתהיו שם.\nעובדים מהבית או לוקחים אותה איתכם? זכיתם בדובדבן שבקצפת. מאיה בת 6, ומחכה להתחיל שוב.",
        age: 6,
        male: false,
        puppy: false,
        size: "medium" as const,
        trained: true,
    },
]

async function copyImage(sourceFile: string, uploadName: string): Promise<string> {
    const from = path.join(IMPORTS_DIR, sourceFile)
    if (!fs.existsSync(from)) {
        throw new Error(`Missing image: ${from}`)
    }
    fs.mkdirSync(UPLOADS_DIR, { recursive: true })
    const to = path.join(UPLOADS_DIR, uploadName)
    const ext = path.extname(uploadName).toLowerCase()
    let pipeline = sharp(from).rotate().resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: "inside",
        withoutEnlargement: true,
    })
    if (ext === ".png") {
        pipeline = pipeline.png({ compressionLevel: 8 })
    } else {
        pipeline = pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    }
    await pipeline.toFile(to)
    return `/uploads/letlive/${uploadName}`
}

async function main() {
    const uri = process.env.MONGODB_URI
    if (!uri) {
        throw new Error("MONGODB_URI is not set in server/.env")
    }

    await mongoose.connect(uri)
    console.log("Connected to MongoDB")

    for (const dog of LETLIVE_DOGS) {
        const existing = await DogModel.findOne({
            name: dog.name,
            contactName: ORG_CONTACT.contactName,
        })
        if (existing) {
            const image = await copyImage(dog.sourceFile, dog.uploadName)
            await DogModel.updateOne(
                { _id: existing._id },
                {
                    $set: {
                        isOrganization: true,
                        organizationWebsite: ORG_WEBSITE,
                        image,
                        description: dog.description,
                        ...ORG_DOG_FIELDS,
                    },
                }
            )
            console.log(`Updated: ${dog.name} (${image})`)
            continue
        }

        const image = await copyImage(dog.sourceFile, dog.uploadName)
        const created = await DogModel.create({
            name: dog.name,
            description: dog.description,
            age: dog.age,
            image,
            male: dog.male,
            indoor: true,
            trained: dog.trained,
            pottyTrained: true,
            hypoallergenic: false,
            ...ORG_DOG_FIELDS,
            puppy: dog.puppy,
            breed: ["מעורב"],
            size: dog.size,
            ...ORG_CONTACT,
        })
        console.log(`Added: ${created.name} (${image})`)
    }

    await mongoose.disconnect()
    console.log("Done.")
}

main().catch((err) => {
    console.error(err)
    process.exit(1)
})

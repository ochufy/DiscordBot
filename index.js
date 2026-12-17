require("dotenv/config");
const express = require("express");
const { Client, IntentsBitField } = require("discord.js");
const { encode, decode } = require("morsee");
// Create an Express app
const app = express();
const port = process.env.PORT || 4000;

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMembers,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent,
  ],
});

const token = process.env.DISCORD_BOT_TOKEN;

const PREFIX = "p.";

const INSTAGRAM_REGEX =
  /(?<![a-zA-Z0-9.-])(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/((?:[a-zA-Z0-9._]+\/)?(?:p|reel|reels|share)\/[a-zA-Z0-9_-]+)\/?(?:\?[^\s>]*)?(?:#[^\s>]*)?/gi;

client.once("clientReady", () => {
  console.log("Bot is online!");
});

client.on("messageCreate", async (message) => {
  // Ignore messages from the bot itself
  if (message.author.bot) return;

  const substrings = [
    process.env.MESSAGE_SUBSTRING,
    process.env.MESSAGE_SUBSTRING_2,
    process.env.MESSAGE_SUBSTRING_3,
  ];

  const isReply = message.reference !== null;

  if (message.content.toLowerCase().startsWith(PREFIX)) {
    // Remove prefix and split into command + args
    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // Commands
    switch (command) {
      case "morse":
        if (isReply) {
          const repliedMessage = await message.fetchReference();
          const decoded = decode(repliedMessage.content);

          if (decoded) {
            message.channel.send(`Message says: **${decoded}**`);
          } else {
            message.channel.send("Doesn't look like Morse to me...");
          }
        }
        break;

      case "help":
        message.channel.send(`
**Command List**
----------------
p.morse  - Reply to a message with this command to translate the Morse Code
    `);
        break;
    }
  }

  const igMatches = [...message.content.matchAll(INSTAGRAM_REGEX)];
  if (igMatches.length > 0) {
    const sanitizedLinks = [
      ...new Set(
        igMatches.map((match) => `https://www.oginstagram.com/${match[1]}/`)
      ),
    ];

    try {
      await message.channel.send({
        content: `Sent by <@${message.author.id}>\n${sanitizedLinks.join("\n")}`,
        allowedMentions: { parse: [] },
      });

      if (message.deletable) {
        await message.delete();
      }
    } catch (err) {
      console.error("Failed to replace Instagram link message:", err);
    }
  }

  if (substrings.some((sub) => message.content.includes(sub))) {
    const targetDm = client.users.cache.get(process.env.TARGET_USER_ID);

    if (targetDm) {
      // Generate the link to the original message
      const messageLink = `https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id}`;

      // Send the message with the link to my DM
      const messageToSend = `Message from **${message.author.displayName}** in **#${message.channel.name}**: \n${message.content}\n${messageLink}`;
      targetDm.send(messageToSend); // Send the modified message to my DM
    } else {
      console.log("Target channel not found.");
    }
  }
});

// Log in to Discord with your app's token
client.login(token);

// Add a route for your server to handle HTTP requests
app.get("/", (req, res) => {
  res.status(200).send("Discord bot is running!");
});

// Start the Express server and listen on a port
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});

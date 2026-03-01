require("dotenv/config");
const express = require("express");
const { Client, IntentsBitField } = require("discord.js");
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

client.once("clientReady", () => {
  console.log("Bot is online!");
});

client.on("messageCreate", (message) => {
  // Ignore messages from the bot itself
  if (message.author.bot) return;

  const substrings = [process.env.MESSAGE_SUBSTRING, process.env.MESSAGE_SUBSTRING_2];

  if (substrings.some(sub => message.content.includes(sub))) {
    const targetDm = client.users.cache.get(
      process.env.TARGET_USER_ID
    );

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

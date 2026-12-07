import 'dotenv/config';
import {
  ActivityType,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  PermissionFlagsBits,
  REST,
  Routes,
  SlashCommandBuilder,
} from 'discord.js';

const token = process.env.DISCORD_TOKEN?.trim();
const clientId = process.env.CLIENT_ID?.trim();
const guildId = process.env.GUILD_ID?.trim();

if (!token || !clientId) {
  console.error('Missing DISCORD_TOKEN or CLIENT_ID. Add them to your environment variables.');
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Проверява дали ботът работи.'),

  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Показва списък с командите.'),

  new SlashCommandBuilder()
    .setName('server')
    .setDescription('Показва информация за този Discord сървър.'),

  new SlashCommandBuilder()
    .setName('say')
    .setDescription('Изпраща съобщение от името на бота (за модератори).')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption((option) =>
      option
        .setName('message')
        .setDescription('Текстът, който ботът да изпрати.')
        .setMaxLength(1800)
        .setRequired(true),
    ),
].map((command) => command.toJSON());

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

async function registerSlashCommands() {
  const rest = new REST({ version: '10' }).setToken(token);
  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);

  await rest.put(route, { body: commands });
  console.log(
    guildId
      ? `Registered ${commands.length} slash commands for guild ${guildId}.`
      : `Registered ${commands.length} global slash commands.`,
  );
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`✅ Logged in as ${readyClient.user.tag}`);
  readyClient.user.setPresence({
    activities: [{ name: '/help', type: ActivityType.Listening }],
    status: 'online',
  });

  try {
    await registerSlashCommands();
  } catch (error) {
    console.error('Could not register slash commands:', error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    switch (interaction.commandName) {
      case 'ping': {
        await interaction.reply(`🏓 Pong! Закъснение: ${client.ws.ping} ms.`);
        break;
      }

      case 'help': {
        const helpEmbed = new EmbedBuilder()
          .setColor(0x5865f2)
          .setTitle('🤖 Dobri Discord Bot – команди')
          .setDescription('Ето какво може да прави ботът:')
          .addFields(
            { name: '`/ping`', value: 'Проверява дали ботът е онлайн.', inline: false },
            { name: '`/help`', value: 'Показва това помощно съобщение.', inline: false },
            { name: '`/server`', value: 'Показва информация за сървъра.', inline: false },
            { name: '`/say message:текст`', value: 'Изпраща текст от името на бота. Само за членове с Manage Messages.', inline: false },
          )
          .setFooter({ text: 'Dobri Discord Bot' });

        await interaction.reply({ embeds: [helpEmbed] });
        break;
      }

      case 'server': {
        if (!interaction.inGuild()) {
          await interaction.reply({ content: 'Тази команда работи само в сървър.', ephemeral: true });
          break;
        }

        const guild = interaction.guild;
        const serverEmbed = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle(`📊 ${guild.name}`)
          .addFields(
            { name: 'Собственик', value: `<@${guild.ownerId}>`, inline: true },
            { name: 'Членове', value: String(guild.memberCount), inline: true },
            { name: 'Създаден на', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
            { name: 'ID на сървъра', value: guild.id, inline: false },
          );

        if (guild.iconURL()) serverEmbed.setThumbnail(guild.iconURL({ size: 256 }));
        await interaction.reply({ embeds: [serverEmbed] });
        break;
      }

      case 'say': {
        if (!interaction.inGuild()) {
          await interaction.reply({ content: 'Тази команда работи само в сървър.', ephemeral: true });
          break;
        }

        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
          await interaction.reply({ content: 'Нямаш разрешение за тази команда.', ephemeral: true });
          break;
        }

        const message = interaction.options.getString('message', true);
        const channel = interaction.channel;

        if (!channel?.isTextBased() || typeof channel.send !== 'function') {
          await interaction.reply({ content: 'Не мога да изпратя съобщение в този канал.', ephemeral: true });
          break;
        }

        await channel.send({
          content: message,
          // Prevent accidental @everyone, @here, or user mention notifications.
          allowedMentions: { parse: [] },
        });
        await interaction.reply({ content: '✅ Съобщението е изпратено.', ephemeral: true });
        break;
      }

      default:
        await interaction.reply({ content: 'Непозната команда. Използвай `/help`.', ephemeral: true });
    }
  } catch (error) {
    console.error(`Error handling /${interaction.commandName}:`, error);

    const errorMessage = 'Възникна грешка при изпълнение на командата.';
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: errorMessage, ephemeral: true }).catch(() => {});
    } else {
      await interaction.reply({ content: errorMessage, ephemeral: true }).catch(() => {});
    }
  }
});

client.on(Events.Error, (error) => {
  console.error('Discord client error:', error);
});

process.on('SIGINT', () => {
  console.log('Stopping bot...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Stopping bot...');
  client.destroy();
  process.exit(0);
});

client.login(token).catch((error) => {
  console.error('Could not log in to Discord. Check DISCORD_TOKEN.', error);
  process.exit(1);
});

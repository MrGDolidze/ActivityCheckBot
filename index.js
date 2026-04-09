const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, AuditLogEvent, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ChannelType, AttachmentBuilder } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;

const ROLES = ['Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin', 'Jr Developer', 'Developer', 'Sr Developer', 'Co Manager', 'Manager', 'Senior Manager', 'Co Owner', 'Owner'];
const HELPER_ROLE = 'Helper';
const SR_HELPER_ROLE = 'Sr Helper';
const MUTED_ROLE_NAME = 'Muted';

const BAD_WORDS = ['damn', 'crap', 'piss', 'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'dick', 'cunt', 'whore', 'slut', 'retard', 'nigger', 'faggot', 'kys', 'kill yourself'];
const ALLOWED_BAD_WORDS = ['hell'];
const DISCORD_INVITE_PATTERNS = [/discord\.gg\/\S+/gi, /discord\.com\/invite\/\S+/gi, /dsc\.gg\/\S+/gi];

let activityData = new Map();
let lastMessageMap = new Map();
let warningCount = new Map();
let muteTimers = new Map();
let ticketData = new Map();
let staffPoints = new Map();
let userLevels = new Map();
let userXp = new Map();
let userBalance = new Map();
let afkUsers = new Map();
let customCommands = new Map();
let invites = new Map();
let marriedUsers = new Map();

const processedEvents = new Set();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildInvites, GatewayIntentBits.GuildMessageReactions
    ]
});

const staffRoles = ['Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin', 'Jr Developer', 'Developer', 'Sr Developer', 'Co Manager', 'Manager', 'Senior Manager', 'Co Owner', 'Owner', 'Helper', 'Sr Helper'];
const exemptRoles = ['Manager', 'Senior Manager', 'Co Owner', 'Owner'];

function isExemptRole(member) {
    return member.roles.cache.some(role => exemptRoles.includes(role.name));
}

function isHelperRole(member) {
    return member.roles.cache.some(role => role.name === HELPER_ROLE || role.name === SR_HELPER_ROLE);
}

function isStaff(member) {
    return member.roles.cache.some(role => staffRoles.includes(role.name));
}

function containsBadWord(message) {
    const lowerMsg = message.toLowerCase();
    const words = lowerMsg.split(/\s+/);
    for (const word of words) {
        const cleanWord = word.replace(/[^\w]/g, '');
        for (const badWord of BAD_WORDS) {
            if (cleanWord === badWord.toLowerCase() && !ALLOWED_BAD_WORDS.includes(badWord)) return badWord;
        }
    }
    return null;
}

function containsInviteLink(message) {
    return DISCORD_INVITE_PATTERNS.some(p => p.test(message));
}

function containsAtEveryone(message) {
    return message.includes('@everyone') || message.includes('@here');
}

function addXp(userId, guildId, amount) {
    const key = `${guildId}-${userId}`;
    const currentXp = userXp.get(key) || 0;
    const currentLevel = userLevels.get(key) || 1;
    const newXp = currentXp + amount;
    if (newXp >= currentLevel * 500) {
        userLevels.set(key, currentLevel + 1);
        userXp.set(key, newXp - currentLevel * 500);
        return { leveledUp: true, level: currentLevel + 1 };
    }
    userXp.set(key, newXp);
    return { leveledUp: false, level: currentLevel };
}

function addBalance(userId, amount) {
    const current = userBalance.get(userId) || 0;
    userBalance.set(userId, current + amount);
    return current + amount;
}

async function sendLog(channelName, guild, title, color, fields) {
    try {
        const logChannel = guild.channels.cache.find(c => c.name === channelName);
        if (!logChannel) return;
        const embed = new EmbedBuilder().setColor(color).setTitle(title).setTimestamp();
        for (const field of fields) embed.addFields({ name: field.name, value: field.value, inline: field.inline || false });
        await logChannel.send({ embeds: [embed] });
    } catch (e) {}
}

async function getOrCreateMutedRole(guild) {
    let mutedRole = guild.roles.cache.find(r => r.name === MUTED_ROLE_NAME);
    if (!mutedRole) {
        try {
            mutedRole = await guild.roles.create({ name: MUTED_ROLE_NAME, color: '#818386', permissions: [] });
            guild.channels.cache.forEach(async (ch) => {
                await ch.permissionOverwrites.create(mutedRole, { SendMessages: false, AddReactions: false, Speak: false });
            });
        } catch (e) { return null; }
    }
    return mutedRole;
}

async function muteUser(member, durationMinutes, reason) {
    try {
        if (member.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers) && member.moderatable) {
            try {
                await member.timeout(durationMinutes * 60 * 1000, reason);
                return { success: true };
            } catch (e) {}
        }
        const mutedRole = await getOrCreateMutedRole(member.guild);
        if (!mutedRole || !member.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles) || !member.manageable) {
            return { success: false };
        }
        await member.roles.add(mutedRole, reason);
        const existingTimer = muteTimers.get(member.id);
        if (existingTimer) clearTimeout(existingTimer);
        const timer = setTimeout(async () => {
            try { if (member.roles.cache.has(mutedRole.id)) await member.roles.remove(mutedRole, 'Mute expired'); }
            catch (e) {}
            muteTimers.delete(member.id);
        }, durationMinutes * 60 * 1000);
        muteTimers.set(member.id, timer);
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

function updateUserActivity(user, presence, lastMessageTime = null) {
    const now = Date.now();
    let lastActive = activityData.get(user.id)?.lastActive || now;
    let lastMsg = activityData.get(user.id)?.lastMessage || null;
    let messageCount = activityData.get(user.id)?.messageCount || 0;
    
    if (lastMessageTime) {
        lastMsg = lastMessageTime;
        if (lastMsg > lastActive) lastActive = lastMsg;
        messageCount++;
    }
    
    let status = '⚫ Offline';
    if (presence) {
        if (presence.status === 'online') status = '🟢 Online';
        else if (presence.status === 'idle') status = '🌙 Idle';
        else if (presence.status === 'dnd') status = '🔴 DND';
        lastActive = now;
    }
    
    let lastActiveHours = 'N/A';
    if (lastActive) {
        const mins = Math.floor((now - lastActive) / 60000);
        if (mins < 1) lastActiveHours = 'Just now';
        else if (mins < 60) lastActiveHours = `${mins}m ago`;
        else if (mins < 1440) lastActiveHours = `${Math.floor(mins / 60)}h ago`;
        else lastActiveHours = `${Math.floor(mins / 1440)}d ago`;
    }
    
    let lastMsgHours = 'No messages';
    if (lastMsg) {
        const mins = Math.floor((now - lastMsg) / 60000);
        if (mins < 1) lastMsgHours = 'Just now';
        else if (mins < 60) lastMsgHours = `${mins}m ago`;
        else if (mins < 1440) lastMsgHours = `${Math.floor(mins / 60)}h ago`;
        else lastMsgHours = `${Math.floor(mins / 1440)}d ago`;
    }
    
    activityData.set(user.id, { username: user.username, lastActive, lastMessage: lastMsg, status, lastActiveHours, lastMsgHours, messageCount });
}

async function createTicket(interaction, type) {
    const guild = interaction.guild;
    const user = interaction.user;
    const config = { 
        general: { name: 'support', emoji: '🎫', color: 0x5865F2 }, 
        report: { name: 'report', emoji: '🚨', color: 0xFF0000 }, 
        partner: { name: 'partner', emoji: '🤝', color: 0x00FF00 } 
    };
    const cfg = config[type];
    const staffRole = guild.roles.cache.find(r => r.name === 'Staff');
    
    const ticketChannel = await guild.channels.create({
        name: `${cfg.emoji}・${cfg.name}-${user.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
            { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
        ]
    });
    
    if (staffRole) await ticketChannel.permissionOverwrites.create(staffRole, { ViewChannel: true, SendMessages: true });
    
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('claim_ticket').setLabel('Claim').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('close_ticket').setLabel('Close').setStyle(ButtonStyle.Danger)
    );
    
    const embed = new EmbedBuilder().setTitle(`${cfg.emoji} ${type} Ticket`).setDescription(`Welcome ${user}. Staff will assist soon.`).setColor(cfg.color).setTimestamp();
    await ticketChannel.send({ content: staffRole ? `${staffRole}` : '@here', embeds: [embed], components: [row] });
    ticketData.set(ticketChannel.id, { owner: user.id, type, claimed: null });
    return ticketChannel;
}

client.on('ready', async () => {
    console.log(`${client.user.tag} online`);
    
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    const commands = [
        new SlashCommandBuilder().setName('help').setDescription('Show all commands'),
        new SlashCommandBuilder().setName('activitycheck').setDescription('Check member activity').addStringOption(o => o.setName('role').setDescription('Role to check').setRequired(true).addChoices(...ROLES.map(r => ({ name: r, value: r })), { name: 'Helper', value: 'Helper' }, { name: 'Sr Helper', value: 'Sr Helper' })),
        new SlashCommandBuilder().setName('msg').setDescription('Send message as bot').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)).addStringOption(o => o.setName('message').setDescription('Message').setRequired(true)),
        new SlashCommandBuilder().setName('addemoji').setDescription('Add emoji to server').addStringOption(o => o.setName('name').setDescription('Emoji name').setRequired(true)).addStringOption(o => o.setName('url').setDescription('Image URL').setRequired(true)),
        new SlashCommandBuilder().setName('setnick').setDescription('Set nickname').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)).addStringOption(o => o.setName('nickname').setDescription('New nickname').setRequired(true)),
        new SlashCommandBuilder().setName('avatar').setDescription('Show avatar').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('server').setDescription('Server information'),
        new SlashCommandBuilder().setName('invites').setDescription('Check invites').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('ticketsetup').setDescription('Setup ticket system').addChannelOption(o => o.setName('channel').setDescription('Panel channel').setRequired(true)),
        new SlashCommandBuilder().setName('warn').setDescription('Warn a user').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),
        new SlashCommandBuilder().setName('warnings').setDescription('Check warnings').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('clearwarnings').setDescription('Clear warnings').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('lock').setDescription('Lock channel'),
        new SlashCommandBuilder().setName('unlock').setDescription('Unlock channel'),
        new SlashCommandBuilder().setName('slowmode').setDescription('Set slowmode').addIntegerOption(o => o.setName('seconds').setDescription('Seconds').setRequired(true)),
        new SlashCommandBuilder().setName('purge').setDescription('Delete messages').addIntegerOption(o => o.setName('amount').setDescription('Amount').setRequired(true)),
        new SlashCommandBuilder().setName('tempban').setDescription('Temporary ban').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)).addIntegerOption(o => o.setName('days').setDescription('Days').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason')),
        new SlashCommandBuilder().setName('userinfo').setDescription('User information').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('ping').setDescription('Bot latency'),
        new SlashCommandBuilder().setName('uptime').setDescription('Bot uptime'),
        new SlashCommandBuilder().setName('level').setDescription('Check level').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('leaderboard').setDescription('XP leaderboard'),
        new SlashCommandBuilder().setName('daily').setDescription('Claim daily reward'),
        new SlashCommandBuilder().setName('balance').setDescription('Check balance').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('afk').setDescription('Set AFK status').addStringOption(o => o.setName('reason').setDescription('Reason')),
        new SlashCommandBuilder().setName('suggest').setDescription('Submit suggestion').addStringOption(o => o.setName('suggestion').setDescription('Your suggestion').setRequired(true)),
        new SlashCommandBuilder().setName('apply').setDescription('Submit application').addStringOption(o => o.setName('position').setDescription('Position').setRequired(true)).addStringOption(o => o.setName('experience').setDescription('Experience').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),
        new SlashCommandBuilder().setName('ticketstats').setDescription('View ticket statistics').addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('ticketleaderboard').setDescription('Top ticket solvers'),
        new SlashCommandBuilder().setName('slot').setDescription('Play slot machine').addIntegerOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true)),
        new SlashCommandBuilder().setName('8ball').setDescription('Ask magic 8ball').addStringOption(o => o.setName('question').setDescription('Question').setRequired(true)),
        new SlashCommandBuilder().setName('marry').setDescription('Marry someone').addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('divorce').setDescription('Divorce your partner'),
        new SlashCommandBuilder().setName('customcommand').setDescription('Create custom command').addStringOption(o => o.setName('name').setDescription('Command name').setRequired(true)).addStringOption(o => o.setName('response').setDescription('Response').setRequired(true)),
        new SlashCommandBuilder().setName('embed').setDescription('Create embed').addStringOption(o => o.setName('title').setDescription('Title').setRequired(true)).addStringOption(o => o.setName('description').setDescription('Description').setRequired(true)).addStringOption(o => o.setName('color').setDescription('Hex color (e.g. FF0000)')),
        new SlashCommandBuilder().setName('announce').setDescription('Send announcement').addStringOption(o => o.setName('message').setDescription('Message').setRequired(true))
    ];
    
    try {
        await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { body: commands.map(c => c.toJSON()) });
        console.log('Commands registered');
    } catch (e) {
        console.error('Command registration failed:', e);
    }
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        await guild.members.fetch();
        const guildInvites = await guild.invites.fetch();
        const inviteMap = new Map(guildInvites.map(i => [i.code, { inviter: i.inviter.id, uses: i.uses }]));
        invites.set(guild.id, inviteMap);
        
        guild.members.cache.forEach(member => {
            if (!member.user.bot) {
                const presence = guild.presences.cache.get(member.id);
                updateUserActivity(member.user, presence, null);
            }
        });
    }
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    const oldTimeout = oldMember.communicationDisabledUntil;
    const newTimeout = newMember.communicationDisabledUntil;
    
    if (oldTimeout?.getTime() !== newTimeout?.getTime()) {
        const eventKey = `timeout-${newMember.id}`;
        if (processedEvents.has(eventKey)) return;
        processedEvents.add(eventKey);
        setTimeout(() => processedEvents.delete(eventKey), 10000);
        
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberUpdate, limit: 1 });
            const log = auditLogs.entries.first();
            if (!log || log.target.id !== newMember.id) return;
            
            if (newTimeout && !oldTimeout) {
                const fields = [
                    { name: 'Staff', value: log.executor.tag, inline: true },
                    { name: 'User', value: newMember.user.tag, inline: true },
                    { name: 'Expires', value: `<t:${Math.floor(newTimeout.getTime() / 1000)}:R>`, inline: false }
                ];
                if (log.reason) fields.push({ name: 'Reason', value: log.reason });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔇 Member Muted', 0xFEE75C, fields);
            } else if (!newTimeout && oldTimeout) {
                const fields = [
                    { name: 'Staff', value: log.executor.tag, inline: true },
                    { name: 'User', value: newMember.user.tag, inline: true }
                ];
                if (log.reason) fields.push({ name: 'Reason', value: log.reason });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔊 Member Unmuted', 0x57F287, fields);
            }
        } catch (e) {}
    }
});

client.on('guildMemberRemove', async (member) => {
    const guild = member.guild;
    if (guild.id !== GUILD_ID) return;
    
    setTimeout(async () => {
        try {
            const kickLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 1 });
            const kick = kickLogs.entries.first();
            if (kick && kick.target.id === member.id && (Date.now() - kick.createdTimestamp) < 10000) {
                const fields = [{ name: 'Staff', value: kick.executor.tag, inline: true }, { name: 'User', value: member.user.tag, inline: true }];
                if (kick.reason) fields.push({ name: 'Reason', value: kick.reason });
                await sendLog('₊🛡️╺╸staff-logs', guild, '👢 Member Kicked', 0xFFA500, fields);
                return;
            }
            const banLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 });
            const ban = banLogs.entries.first();
            if (ban && ban.target.id === member.id && (Date.now() - ban.createdTimestamp) < 10000) {
                const fields = [{ name: 'Staff', value: ban.executor.tag, inline: true }, { name: 'User', value: member.user.tag, inline: true }];
                if (ban.reason) fields.push({ name: 'Reason', value: ban.reason });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔨 Member Banned', 0xFF0000, fields);
            }
        } catch (e) {}
    }, 1000);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    const member = guild.members.cache.get(message.author.id);
    if (!member) return;
    
    const afkEntry = afkUsers.get(message.author.id);
    if (afkEntry) {
        afkUsers.delete(message.author.id);
        message.channel.send(`Welcome back ${message.author}`).then(m => setTimeout(() => m.delete(), 5000));
        try { await member.setNickname(member.displayName.replace('[AFK] ', '')); } catch (e) {}
    }
    
    message.mentions.users.forEach(async (user) => {
        const mentionedAfk = afkUsers.get(user.id);
        if (mentionedAfk) message.channel.send(`${user.username} is AFK: ${mentionedAfk.reason}`).then(m => setTimeout(() => m.delete(), 5000));
    });
    
    lastMessageMap.set(message.author.id, message.createdTimestamp);
    const presence = guild.presences.cache.get(message.author.id);
    updateUserActivity(message.author, presence, message.createdTimestamp);
    
    const xpResult = addXp(message.author.id, guild.id, Math.floor(Math.random() * 20) + 10);
    if (xpResult.leveledUp) {
        addBalance(message.author.id, 100);
        message.channel.send(`🎉 ${message.author} reached level ${xpResult.level}! +100 coins.`).then(m => setTimeout(() => m.delete(), 5000));
    }
    
    const cmd = customCommands.get(message.content.toLowerCase());
    if (cmd) return message.channel.send(cmd);
    
    if (isExemptRole(member)) return;
    
    let violation = null;
    if (containsAtEveryone(message.content)) violation = '@everyone/@here';
    else if (containsInviteLink(message.content)) violation = 'invite link';
    else {
        const bad = containsBadWord(message.content);
        if (bad && !isHelperRole(member)) violation = 'bad word';
    }
    
    if (violation) {
        await message.delete().catch(() => {});
        const warns = (warningCount.get(message.author.id) || 0) + 1;
        warningCount.set(message.author.id, warns);
        let muteMinutes = warns === 1 ? 5 : warns === 2 ? 10 : 60;
        let warnMsg = warns === 1 ? `⚠️ Warning 1/3 - ${message.author}, muted 5m` : warns === 2 ? `⚠️ Warning 2/3 - ${message.author}, muted 10m` : `🚫 Final - ${message.author}, muted 1h`;
        
        const msg = await message.channel.send(warnMsg).catch(() => {});
        if (msg) setTimeout(() => msg.delete(), 5000);
        
        await muteUser(member, muteMinutes, `Auto-mod: ${violation} (${warns}/3)`);
        
        const fields = [
            { name: 'User', value: message.author.tag, inline: true },
            { name: 'Violation', value: violation, inline: true },
            { name: 'Warning', value: `${warns}/3`, inline: true },
            { name: 'Channel', value: message.channel.name, inline: true }
        ];
        await sendLog('₊🖤╺╸chat-logs', guild, '🔇 Auto-Mod Mute', 0xFEE75C, fields);
        await sendLog('₊⚕️╺╸staff-chat', guild, 'Auto-Mod Action', 0xFF0000, fields);
    }
});

client.on('inviteCreate', async (invite) => {
    const guildInvites = invites.get(invite.guild.id) || new Map();
    guildInvites.set(invite.code, { inviter: invite.inviter.id, uses: invite.uses });
    invites.set(invite.guild.id, guildInvites);
});

client.on('guildMemberAdd', async (member) => {
    const guildInvites = await member.guild.invites.fetch();
    const cachedInvites = invites.get(member.guild.id) || new Map();
    
    for (const [code, invite] of guildInvites) {
        const cached = cachedInvites.get(code);
        if (cached && invite.uses > cached.uses) {
            const inviterData = invites.get(`${member.guild.id}-${cached.inviter}`) || 0;
            invites.set(`${member.guild.id}-${cached.inviter}`, inviterData + 1);
            break;
        }
    }
    
    invites.set(member.guild.id, new Map(guildInvites.map(i => [i.code, { inviter: i.inviter.id, uses: i.uses }])));
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton()) {
        const ticket = ticketData.get(interaction.channel.id);
        if (!ticket) return;
        
        if (interaction.customId === 'claim_ticket') {
            if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
            if (ticket.claimed) return interaction.reply({ content: 'Already claimed.', ephemeral: true });
            ticket.claimed = interaction.user.id;
            ticketData.set(interaction.channel.id, ticket);
            await interaction.channel.permissionOverwrites.create(interaction.user.id, { ViewChannel: true, SendMessages: true });
            await interaction.reply(`Claimed by ${interaction.user}`);
        }
        
        if (interaction.customId === 'close_ticket') {
            if (ticket.owner !== interaction.user.id && !isStaff(interaction.member)) return interaction.reply({ content: 'Cannot close.', ephemeral: true });
            if (ticket.claimed) { 
                staffPoints.set(ticket.claimed, (staffPoints.get(ticket.claimed) || 0) + 10);
                addBalance(ticket.owner, 50);
            }
            await interaction.reply('Closing...');
            setTimeout(() => interaction.channel.delete(), 5000);
            ticketData.delete(interaction.channel.id);
        }
    }
    
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_menu') {
        await interaction.deferReply({ ephemeral: true });
        const channel = await createTicket(interaction, interaction.values[0]);
        await interaction.editReply({ content: `Ticket created: ${channel}` });
    }
    
    if (!interaction.isCommand()) return;
    
    const { commandName } = interaction;
    
    if (commandName === 'help') {
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle('📚 Commands').setDescription(
            '**🛡️ Moderation**\n/warn /warnings /clearwarnings /lock /unlock /slowmode /purge /tempban\n\n' +
            '**🎫 Tickets**\n/ticketsetup /ticketstats /ticketleaderboard\n\n' +
            '**🔧 Utility**\n/activitycheck /msg /addemoji /setnick /avatar /server /userinfo /ping /uptime /invites\n\n' +
            '**📊 Leveling**\n/level /leaderboard /daily /balance\n\n' +
            '**🎮 Fun**\n/slot /8ball /marry /divorce /afk\n\n' +
            '**📝 Other**\n/suggest /apply /customcommand /embed /announce'
        );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'activitycheck') {
        await interaction.deferReply();
        const roleName = interaction.options.getString('role');
        const role = interaction.guild.roles.cache.find(r => r.name === roleName);
        if (!role) return interaction.editReply('Role not found.');
        
        const members = role.members.filter(m => !m.user.bot);
        if (!members.size) return interaction.editReply('No members.');
        
        const online = [], idle = [], offline = [];
        for (const m of members.values()) {
            const data = activityData.get(m.id) || { status: 'Unknown', lastMsgHours: 'N/A', messageCount: 0 };
            const p = interaction.guild.presences.cache.get(m.id);
            let icon = '⚫', cat = 'offline';
            if (p) {
                if (p.status === 'online') { icon = '🟢'; cat = 'online'; }
                else if (p.status === 'idle') { icon = '🌙'; cat = 'idle'; }
                else if (p.status === 'dnd') { icon = '🔴'; cat = 'online'; }
            }
            
            let badge = isHelperRole(m) ? (m.roles.cache.some(r => r.name === SR_HELPER_ROLE) ? ' ⭐' : '') : '';
            const info = `${icon} **${m.user.username}${badge}** - Msgs: ${data.messageCount} | Last: ${data.lastMsgHours}`;
            
            if (cat === 'online') online.push(info);
            else if (cat === 'idle') idle.push(info);
            else offline.push(info);
        }
        
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`Activity: ${roleName}`).addFields(
            { name: `🟢 Online (${online.length})`, value: online.slice(0, 15).join('\n') || 'None' },
            { name: `🌙 Idle (${idle.length})`, value: idle.slice(0, 10).join('\n') || 'None' },
            { name: `⚫ Offline (${offline.length})`, value: offline.slice(0, 10).join('\n') || 'None' }
        );
        await interaction.editReply({ embeds: [embed] });
    }
    
    if (commandName === 'msg') {
        const target = interaction.options.getUser('user');
        const msg = interaction.options.getString('message');
        if (target.bot) return interaction.reply({ content: 'Cannot message bots.', ephemeral: true });
        await interaction.channel.send(`📨 **${interaction.user.username}** → **${target.username}**: ${msg}`);
        await interaction.reply({ content: 'Sent.', ephemeral: true });
    }
    
    if (commandName === 'addemoji') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        try {
            const emoji = await interaction.guild.emojis.create({ 
                attachment: interaction.options.getString('url'), 
                name: interaction.options.getString('name') 
            });
            await interaction.reply(`Added ${emoji}`);
        } catch (e) { await interaction.reply({ content: 'Failed.', ephemeral: true }); }
    }
    
    if (commandName === 'setnick') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const nick = interaction.options.getString('nickname');
        if (!target.manageable) return interaction.reply({ content: 'Cannot modify.', ephemeral: true });
        await target.setNickname(nick);
        await interaction.reply(`Nickname set.`);
    }
    
    if (commandName === 'avatar') {
        const target = interaction.options.getUser('user') || interaction.user;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`${target.username}'s Avatar`).setImage(target.displayAvatarURL({ size: 1024 }));
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'server') {
        const g = interaction.guild;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(g.name).setThumbnail(g.iconURL()).addFields(
            { name: 'Owner', value: (await g.fetchOwner()).user.tag, inline: true },
            { name: 'Members', value: `${g.memberCount}`, inline: true },
            { name: 'Roles', value: `${g.roles.cache.size}`, inline: true },
            { name: 'Channels', value: `${g.channels.cache.size}`, inline: true },
            { name: 'Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`, inline: true }
        );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'invites') {
        const target = interaction.options.getUser('user') || interaction.user;
        const count = invites.get(`${interaction.guild.id}-${target.id}`) || 0;
        await interaction.reply(`${target.username} has ${count} invites.`);
    }
    
    if (commandName === 'ticketsetup') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const ch = interaction.options.getChannel('channel');
        const menu = new StringSelectMenuBuilder().setCustomId('ticket_menu').setPlaceholder('Select ticket type').addOptions(
            { label: 'General Support', value: 'general', emoji: '🎫' },
            { label: 'Player Report', value: 'report', emoji: '🚨' },
            { label: 'Partnership', value: 'partner', emoji: '🤝' }
        );
        const embed = new EmbedBuilder().setColor(0x5865F2).setTitle('🎫 Support Tickets').setDescription('Select a ticket type below.');
        await ch.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
        await interaction.reply({ content: 'Ticket panel created.', ephemeral: true });
    }
    
    if (commandName === 'warn') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const reason = interaction.options.getString('reason');
        const warns = (warningCount.get(target.id) || 0) + 1;
        warningCount.set(target.id, warns);
        await interaction.reply(`Warned ${target.user.tag} (${warns}/3)\nReason: ${reason}`);
        
        if (warns === 3) await muteUser(target, 60, '3 warnings reached');
    }
    
    if (commandName === 'warnings') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        await interaction.reply(`${target.user.tag} has ${warningCount.get(target.id) || 0}/3 warnings.`);
    }
    
    if (commandName === 'clearwarnings') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        warningCount.delete(target.id);
        await interaction.reply(`Cleared warnings for ${target.user.tag}.`);
    }
    
    if (commandName === 'lock') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
        await interaction.reply('🔒 Channel locked.');
    }
    
    if (commandName === 'unlock') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
        await interaction.reply('🔓 Channel unlocked.');
    }
    
    if (commandName === 'slowmode') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const sec = interaction.options.getInteger('seconds');
        await interaction.channel.setRateLimitPerUser(sec);
        await interaction.reply(`Slowmode set to ${sec}s.`);
    }
    
    if (commandName === 'purge') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const amt = Math.min(interaction.options.getInteger('amount'), 100);
        await interaction.channel.bulkDelete(amt, true);
        await interaction.reply({ content: `Deleted ${amt} messages.`, ephemeral: true });
    }
    
    if (commandName === 'tempban') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const days = interaction.options.getInteger('days');
        const reason = interaction.options.getString('reason') || 'No reason';
        await target.ban({ days: 7, reason });
        setTimeout(async () => { await interaction.guild.members.unban(target.id).catch(() => {}); }, days * 86400000);
        await interaction.reply(`Banned ${target.user.tag} for ${days} days.`);
    }
    
    if (commandName === 'userinfo') {
        const target = interaction.options.getMember('user') || interaction.member;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(target.user.tag).setThumbnail(target.user.displayAvatarURL()).addFields(
            { name: 'Joined', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:R>`, inline: true },
            { name: 'Created', value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: 'Roles', value: `${target.roles.cache.filter(r => r.name !== '@everyone').map(r => r.name).join(', ') || 'None'}` }
        );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'ping') {
        const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true });
        await interaction.editReply(`Pong! ${sent.createdTimestamp - interaction.createdTimestamp}ms | API: ${client.ws.ping}ms`);
    }
    
    if (commandName === 'uptime') {
        const uptime = Math.floor(client.uptime / 1000);
        const d = Math.floor(uptime / 86400);
        const h = Math.floor((uptime % 86400) / 3600);
        const m = Math.floor((uptime % 3600) / 60);
        await interaction.reply(`Uptime: ${d}d ${h}h ${m}m`);
    }
    
    if (commandName === 'level') {
        const target = interaction.options.getUser('user') || interaction.user;
        const key = `${interaction.guild.id}-${target.id}`;
        const lvl = userLevels.get(key) || 1;
        const xp = userXp.get(key) || 0;
        await interaction.reply(`${target.username} is level ${lvl} (${xp}/${lvl * 500} XP)`);
    }
    
    if (commandName === 'leaderboard') {
        const entries = Array.from(userLevels.entries()).filter(([k]) => k.startsWith(interaction.guild.id)).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const list = await Promise.all(entries.map(async ([k, lvl], i) => {
            const user = await client.users.fetch(k.split('-')[1]).catch(() => ({ username: 'Unknown' }));
            return `${i+1}. ${user.username} - Level ${lvl}`;
        }));
        await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x0099FF).setTitle('XP Leaderboard').setDescription(list.join('\n') || 'No data')] });
    }
    
    if (commandName === 'daily') {
        const key = `daily-${interaction.user.id}`;
        const last = userBalance.get(key) || 0;
        if (Date.now() - last < 86400000) {
            const remaining = Math.floor((86400000 - (Date.now() - last)) / 3600000);
            return interaction.reply({ content: `Already claimed. Wait ${remaining}h.`, ephemeral: true });
        }
        addBalance(interaction.user.id, 500);
        userBalance.set(key, Date.now());
        await interaction.reply('Claimed 500 coins!');
    }
    
    if (commandName === 'balance') {
        const target = interaction.options.getUser('user') || interaction.user;
        await interaction.reply(`${target.username}: ${userBalance.get(target.id) || 0} coins`);
    }
    
    if (commandName === 'afk') {
        const reason = interaction.options.getString('reason') || 'AFK';
        afkUsers.set(interaction.user.id, { reason });
        try { await interaction.member.setNickname(`[AFK] ${interaction.member.displayName}`); } catch (e) {}
        await interaction.reply(`AFK set: ${reason}`);
    }
    
    if (commandName === 'suggest') {
        const ch = interaction.guild.channels.cache.find(c => c.name === 'suggestions');
        if (!ch) return interaction.reply({ content: 'No suggestions channel.', ephemeral: true });
        const embed = new EmbedBuilder().setColor(0x0099FF).setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() }).setDescription(interaction.options.getString('suggestion')).setTimestamp();
        const msg = await ch.send({ embeds: [embed] });
        await msg.react('✅');
        await msg.react('❌');
        await interaction.reply({ content: 'Submitted!', ephemeral: true });
    }
    
    if (commandName === 'apply') {
        const ch = interaction.guild.channels.cache.find(c => c.name === 'applications');
        if (!ch) return interaction.reply({ content: 'No applications channel.', ephemeral: true });
        const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(interaction.options.getString('position')).addFields(
            { name: 'Applicant', value: interaction.user.tag },
            { name: 'Experience', value: interaction.options.getString('experience') },
            { name: 'Reason', value: interaction.options.getString('reason') }
        ).setTimestamp();
        await ch.send({ embeds: [embed] });
        await interaction.reply({ content: 'Submitted!', ephemeral: true });
    }
    
    if (commandName === 'ticketstats') {
        const target = interaction.options.getUser('user') || interaction.user;
        await interaction.reply(`${target.username}: ${staffPoints.get(target.id) || 0} ticket points`);
    }
    
    if (commandName === 'ticketleaderboard') {
        const entries = Array.from(staffPoints.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const list = await Promise.all(entries.map(async ([id, pts], i) => {
            const user = await client.users.fetch(id).catch(() => ({ username: 'Unknown' }));
            return `${i+1}. ${user.username} - ${pts} points`;
        }));
        await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x0099FF).setTitle('Ticket Leaderboard').setDescription(list.join('\n') || 'No data')] });
    }
    
    if (commandName === 'slot') {
        const bet = interaction.options.getInteger('bet');
        const bal = userBalance.get(interaction.user.id) || 0;
        if (bet > bal) return interaction.reply({ content: 'Not enough coins.', ephemeral: true });
        
        const sym = ['🍒', '🍋', '🍊', '🍇', '💎', '7️⃣'];
        const r1 = sym[Math.floor(Math.random() * sym.length)];
        const r2 = sym[Math.floor(Math.random() * sym.length)];
        const r3 = sym[Math.floor(Math.random() * sym.length)];
        
        if (r1 === r2 && r2 === r3) {
            const win = bet * (r1 === '💎' ? 10 : r1 === '7️⃣' ? 5 : 3);
            addBalance(interaction.user.id, win);
            await interaction.reply(`${r1} ${r2} ${r3}\n🎉 Won ${win} coins!`);
        } else {
            addBalance(interaction.user.id, -bet);
            await interaction.reply(`${r1} ${r2} ${r3}\nLost ${bet} coins.`);
        }
    }
    
    if (commandName === '8ball') {
        const responses = ['Yes.', 'No.', 'Maybe.', 'Ask again later.', 'Definitely.', 'Doubtful.'];
        await interaction.reply(`🎱 ${responses[Math.floor(Math.random() * responses.length)]}`);
    }
    
    if (commandName === 'marry') {
        const target = interaction.options.getUser('user');
        if (target.id === interaction.user.id) return interaction.reply({ content: 'Cannot marry yourself.', ephemeral: true });
        if (marriedUsers.has(interaction.user.id)) return interaction.reply({ content: 'Already married.', ephemeral: true });
        marriedUsers.set(interaction.user.id, target.id);
        marriedUsers.set(target.id, interaction.user.id);
        await interaction.reply(`💍 ${interaction.user.username} married ${target.username}!`);
    }
    
    if (commandName === 'divorce') {
        const partner = marriedUsers.get(interaction.user.id);
        if (!partner) return interaction.reply({ content: 'Not married.', ephemeral: true });
        marriedUsers.delete(interaction.user.id);
        marriedUsers.delete(partner);
        await interaction.reply('Divorced.');
    }
    
    if (commandName === 'customcommand') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const name = interaction.options.getString('name').toLowerCase();
        const response = interaction.options.getString('response');
        customCommands.set(name, response);
        await interaction.reply({ content: `Command "${name}" created.`, ephemeral: true });
    }
    
    if (commandName === 'embed') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const title = interaction.options.getString('title');
        const description = interaction.options.getString('description');
        const colorStr = interaction.options.getString('color') || '0099FF';
        const color = parseInt(colorStr.replace('#', ''), 16);
        
        const embed = new EmbedBuilder().setTitle(title).setDescription(description).setColor(color);
        await interaction.channel.send({ embeds: [embed] });
        await interaction.reply({ content: 'Embed sent.', ephemeral: true });
    }
    
    if (commandName === 'announce') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        await interaction.channel.send(`📢 **Announcement**\n${interaction.options.getString('message')}`);
        await interaction.reply({ content: 'Sent.', ephemeral: true });
    }
});

setInterval(() => {
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        guild.members.cache.forEach(member => {
            if (!member.user.bot) {
                const presence = guild.presences.cache.get(member.id);
                const lastMsg = lastMessageMap.get(member.id) || null;
                updateUserActivity(member.user, presence, lastMsg);
            }
        });
    }
}, 60000);

client.login(TOKEN);
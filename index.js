const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, AuditLogEvent, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ChannelType, Collection, AttachmentBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, getVoiceConnection, VoiceConnectionStatus } = require('@discordjs/voice');
const ytdl = require('ytdl-core');
const ytSearch = require('yt-search');
const fs = require('fs');

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;

const ROLES = ['Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin', 'Jr Developer', 'Developer', 'Sr Developer', 'Co Manager', 'Manager', 'Senior Manager', 'Co Owner', 'Owner'];
const HELPER_ROLE = 'Helper';
const SR_HELPER_ROLE = 'Sr Helper';
const MUTED_ROLE_NAME = 'Muted';

const BAD_WORDS = [
    'damn', 'crap', 'piss', 'screw', 'suck', 'jerk', 'idiot', 'stupid', 'dumb', 'moron', 
    'trash', 'garbage', 'loser', 'freak', 'weirdo', 'nuts', 'psycho', 'bastard', 'fuck', 
    'asshole', 'bullshit', 'dipshit', 'douche', 'jackass', 'prick', 'scumbag', 'shit', 
    'shitty', 'shithead', 'freaking', 'frigging', 'goddamn', 'bitch', 'bitchy', 'arse', 
    'bugger', 'bollocks', 'wanker', 'twat', 'numbnuts', 'nitwit', 'dimwit', 'pisshead', 
    'dirtbag', 'slimeball', 'tool', 'clown', 'airhead', 'blockhead', 'bonehead', 'meathead', 
    'loudmouth', 'bigmouth', 'smartass', 'n1gger', 'n1gg3r', 'n1gga', 'nigg3r', 'nigga',
    'l0ser', 'f4g', 'f4gg0t', 'b1tch', 'sh1t', '5hit', 'fuck1ng', '4ss', '4sshole', 'd1ck',
    'cunt', 'wh0re', 'slut', 'p3nis', 'p0rn', 'r4p3', 'm0therfucker', 'c0ck', 'pussy',
    't1ts', 'b00bs', 'dumb4ss', 'j3rk', 'stfu', 'kys', 'retard', 'autist', 'g4y', 'h0m0',
    'tr4nny', 'f4t', 'ug1y', 'stup1d', 'id10t', 'm0r0n', 'l4me', 'w3ird0', 'fre4k', 'cr4p',
    'h3ll', 'd4mn', 'b4stard', 'pr1ck', 'd0uche', 'scumb4g', 'a55', 'biatch', 'w4nker',
    'b0llocks', 'tw4t', 'p1ss', 'shite', 'f00k', 'you suck', 'u suck', 'f u', 'f off',
    'go die', 'go kys', 'piece of shit', 'suck my', 'eat shit', 'shut up', 'wtf', 'mother f',
    'son of a', 'fucktard', 'shitbag', 'assclown', 'dickwad', 'cuntbag', 'bitchass',
    'douchenozzle', 'fuk', 'shyt', 'bich', 'azz', 'dik', 'pusy', 'feg', 'retrd', 'hommo',
    'whorre', 'slt', 'f*ck', 'sh*t', 'b*tch', 'a**', 'd*ck', 'p*ssy', 'c*nt', 'n*gger',
    'f*g', 'f.u.c.k', 's.h.i.t', 'b.i.t.c.h', 'a.s.s', 'd.i.c.k', 'c.u.n.t', 'n.i.g.g.e.r',
    'fuckoff', 'fuckyou', 'shithead', 'asshat', 'effing', 'friggin', 'wiseass', 'jerkface',
    'deadbeat', 'lowlife', 'cheapskate', 'freeloader', 'backstabber', 'scum', 'arsehole',
    'asswipe', 'bozo', 'brat', 'bum', 'butt', 'chump', 'creep', 'crud', 'dork', 'doofus',
    'dingbat', 'dirtball', 'dodo', 'donkey', 'dope', 'drip', 'dunce', 'fathead', 'flake',
    'fool', 'freakshow', 'goof', 'goon', 'grouch', 'halfwit', 'hater', 'hillbilly', 'hog',
    'hooligan', 'hothead', 'ignoramus', 'imbecile', 'joker', 'klutz', 'lamebrain', 'louse',
    'lunatic', 'meatball', 'misfit', 'moocher', 'numbskull', 'oddball', 'oaf', 'pain',
    'peabrain', 'pest', 'pig', 'pinhead', 'rat', 'reject', 'rotten', 'savage', 'scatterbrain',
    'screwball', 'scuzz', 'simpleton', 'skunk', 'slob', 'slug', 'snake', 'snob', 'snoop',
    'spineless', 'stink', 'stiff', 'sucker', 'swine', 'twerp', 'twit', 'weasel', 'whiner',
    'windbag', 'wiseguy', 'zero', 'zombie', 'flunky', 'yes-man', 'copycat', 'trashbag',
    'scoundrel', 'villain', 'troublemaker', 'miscreant', 'knucklehead', 'bonebrain',
    'chucklehead', 'dipstick', 'dumbbell', 'featherbrain', 'goofus', 'nincompoop', 'pillock',
    'berk', 'muppet', 'plonker', 'prat', 'sod', 'numpty', 'daftie', 'eejit', 'gobshite',
    'gormless', 'tosspot', 'wazzock', 'smp'
];

const ALLOWED_BAD_WORDS = ['hell'];
const DISCORD_INVITE_PATTERNS = [/discord\.gg\/\S+/gi, /discord\.com\/invite\/\S+/gi, /discordapp\.com\/invite\/\S+/gi, /dsc\.gg\/\S+/gi, /discord\.me\/\S+/gi];

let activityData = new Map();
let lastMessageMap = new Map();
let warningCount = new Map();
let inactiveNotified = new Map();
let muteTimers = new Map();
let ticketData = new Map();
let ticketPoints = new Map();
let staffPoints = new Map();
let userLevels = new Map();
let userXp = new Map();
let userBalance = new Map();
let userRep = new Map();
let afkUsers = new Map();
let customCommands = new Map();
let reactionRoles = new Map();
let stickyMessages = new Map();
let starboardMessages = new Map();
let giveaways = new Map();
let reminders = new Map();
let polls = new Map();
let suggestions = new Map();
let applications = new Map();
let voiceChannels = new Map();
let invites = new Map();
let highlights = new Map();
let quotes = new Map();
let queue = new Map();
let loops = new Map();
let volumes = new Map();
let marriedUsers = new Map();

const sentMessageTracker = new Map();
const processedEvents = new Set();
const processedMessages = new Set();
const processedInteractions = new Set();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildModeration, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildMessageReactions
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

function isAllowedWord(word) {
    return ALLOWED_BAD_WORDS.includes(word.toLowerCase());
}

function containsBadWord(message) {
    const lowerMsg = message.toLowerCase();
    const words = lowerMsg.split(/\s+/);
    
    for (const word of words) {
        const cleanWord = word.replace(/[^\w]/g, '');
        for (const badWord of BAD_WORDS) {
            if (cleanWord === badWord.toLowerCase() && !isAllowedWord(badWord)) {
                return badWord;
            }
        }
    }
    
    for (const badWord of BAD_WORDS) {
        if (badWord.includes(' ') && lowerMsg.includes(badWord.toLowerCase())) {
            return badWord;
        }
    }
    return null;
}

function containsInviteLink(message) {
    return DISCORD_INVITE_PATTERNS.some(pattern => pattern.test(message));
}

function containsAtEveryone(message) {
    return message.includes('@everyone') || message.includes('@here');
}

function addXp(userId, guildId, amount) {
    const key = `${guildId}-${userId}`;
    const currentXp = userXp.get(key) || 0;
    const currentLevel = userLevels.get(key) || 1;
    const newXp = currentXp + amount;
    const xpNeeded = currentLevel * 500;
    
    if (newXp >= xpNeeded) {
        userLevels.set(key, currentLevel + 1);
        userXp.set(key, newXp - xpNeeded);
        return { leveledUp: true, level: currentLevel + 1 };
    }
    
    userXp.set(key, newXp);
    return { leveledUp: false, level: currentLevel };
}

function addPoints(userId, amount) {
    const current = staffPoints.get(userId) || 0;
    staffPoints.set(userId, current + amount);
    return current + amount;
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
        
        const targetUser = fields.find(f => f.name === 'User')?.value || '';
        const staffUser = fields.find(f => f.name === 'Staff')?.value || '';
        const logKey = `${channelName}-${title}-${targetUser}-${staffUser}`;
        
        const now = Date.now();
        const lastSent = sentMessageTracker.get(logKey);
        
        if (lastSent && (now - lastSent.timestamp) < 15000) {
            try {
                const prevMessage = await logChannel.messages.fetch(lastSent.messageId).catch(() => null);
                if (prevMessage) await prevMessage.delete();
            } catch (e) {}
        }
        
        const embed = new EmbedBuilder().setColor(color).setTitle(title).setTimestamp();
        for (const field of fields) embed.addFields({ name: field.name, value: field.value, inline: field.inline || false });
        
        const sentMessage = await logChannel.send({ embeds: [embed] });
        sentMessageTracker.set(logKey, { messageId: sentMessage.id, timestamp: now });
        
        for (const [key, data] of sentMessageTracker.entries()) {
            if (now - data.timestamp > 30000) sentMessageTracker.delete(key);
        }
        
        setTimeout(async () => {
            try {
                const recentMessages = await logChannel.messages.fetch({ limit: 10 });
                const sameTitleMessages = recentMessages.filter(msg => 
                    msg.author.id === client.user.id && msg.embeds.length > 0 && msg.embeds[0].title === title
                );
                if (sameTitleMessages.size > 1) {
                    const sorted = Array.from(sameTitleMessages.values()).sort((a, b) => b.createdTimestamp - a.createdTimestamp);
                    for (let i = 1; i < sorted.length; i++) await sorted[i].delete().catch(() => {});
                }
            } catch (error) {}
        }, 1500);
    } catch (error) {}
}

async function getOrCreateMutedRole(guild) {
    let mutedRole = guild.roles.cache.find(role => role.name === MUTED_ROLE_NAME);
    if (!mutedRole) {
        try {
            mutedRole = await guild.roles.create({ name: MUTED_ROLE_NAME, color: '#818386', permissions: [] });
            guild.channels.cache.forEach(async (channel) => {
                await channel.permissionOverwrites.create(mutedRole, {
                    SendMessages: false, AddReactions: false, Speak: false,
                    SendMessagesInThreads: false, CreatePublicThreads: false, CreatePrivateThreads: false
                });
            });
        } catch (error) {
            return null;
        }
    }
    return mutedRole;
}

async function muteUser(member, durationMinutes, reason) {
    try {
        if (member.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers) && member.moderatable) {
            try {
                await member.timeout(durationMinutes * 60 * 1000, reason);
                return { success: true, method: 'timeout' };
            } catch (e) {}
        }
        const mutedRole = await getOrCreateMutedRole(member.guild);
        if (!mutedRole || !member.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles) || !member.manageable) {
            return { success: false, method: 'none' };
        }
        await member.roles.add(mutedRole, reason);
        const existingTimer = muteTimers.get(member.id);
        if (existingTimer) clearTimeout(existingTimer);
        const timer = setTimeout(async () => {
            try {
                if (member.roles.cache.has(mutedRole.id)) await member.roles.remove(mutedRole, 'Mute expired');
                muteTimers.delete(member.id);
            } catch (e) {}
        }, durationMinutes * 60 * 1000);
        muteTimers.set(member.id, timer);
        return { success: true, method: 'role' };
    } catch (e) {
        return { success: false, method: 'none' };
    }
}

function updateUserActivity(user, presence, lastMessageTime = null) {
    const now = Date.now();
    let status = 'Inactive';
    let lastActive = activityData.get(user.id)?.lastActive || now;
    let lastMsg = activityData.get(user.id)?.lastMessage || null;
    let messageCount = activityData.get(user.id)?.messageCount || 0;
    
    if (lastMessageTime) {
        lastMsg = lastMessageTime;
        if (lastMsg > lastActive) lastActive = lastMsg;
        messageCount++;
    }
    
    if (presence) {
        const isOnline = presence.status !== 'offline';
        const isPlaying = presence.activities.some(a => a.type === 0);
        const isStreaming = presence.activities.some(a => a.type === 1);
        const isListening = presence.activities.some(a => a.type === 2);
        const hasVoiceActivity = presence.clientStatus && Object.keys(presence.clientStatus).length > 0;
        
        if (isOnline) {
            status = 'Active';
            lastActive = now;
            if (isPlaying) status = '🎮 Gaming';
            else if (isStreaming) status = '📺 Streaming';
            else if (isListening) status = '🎵 Listening';
            else if (hasVoiceActivity) status = '🎤 In Voice';
            else if (presence.status === 'dnd') status = '🔴 Do Not Disturb';
            else if (presence.status === 'idle') status = '🌙 Idle';
        } else {
            status = '⚫ Offline';
        }
    }
    
    let lastActiveHours = 'N/A';
    if (lastActive) {
        const minutesSince = Math.floor((now - lastActive) / 60000);
        if (minutesSince < 1) lastActiveHours = 'Just now';
        else if (minutesSince < 60) lastActiveHours = `${minutesSince}m ago`;
        else if (minutesSince < 1440) lastActiveHours = `${Math.floor(minutesSince / 60)}h ago`;
        else lastActiveHours = `${Math.floor(minutesSince / 1440)}d ago`;
    }
    
    let lastMsgHours = 'No messages';
    if (lastMsg) {
        const minutesSince = Math.floor((now - lastMsg) / 60000);
        if (minutesSince < 1) lastMsgHours = 'Just now';
        else if (minutesSince < 60) lastMsgHours = `${minutesSince}m ago`;
        else if (minutesSince < 1440) lastMsgHours = `${Math.floor(minutesSince / 60)}h ago`;
        else lastMsgHours = `${Math.floor(minutesSince / 1440)}d ago`;
    }
    
    activityData.set(user.id, {
        username: user.username, lastActive, lastMessage: lastMsg, status,
        lastActiveHours, lastMsgHours, userId: user.id, messageCount
    });
}

function createTicketEmbed(title, description, color) {
    return new EmbedBuilder().setTitle(title).setDescription(description).setColor(color).setTimestamp();
}

function createTicketButtons() {
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('claim_ticket').setLabel('Claim').setStyle(ButtonStyle.Success).setEmoji('✅'),
        new ButtonBuilder().setCustomId('close_ticket').setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
        new ButtonBuilder().setCustomId('transcript_ticket').setLabel('Transcript').setStyle(ButtonStyle.Primary).setEmoji('📄')
    );
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('add_staff').setLabel('Add Staff').setStyle(ButtonStyle.Secondary).setEmoji('👥'),
        new ButtonBuilder().setCustomId('remove_staff').setLabel('Remove Staff').setStyle(ButtonStyle.Secondary).setEmoji('👤'),
        new ButtonBuilder().setCustomId('priority_ticket').setLabel('Priority').setStyle(ButtonStyle.Secondary).setEmoji('⚠️')
    );
    return [row1, row2];
}

async function createTicket(interaction, type) {
    const guild = interaction.guild;
    const user = interaction.user;
    const ticketConfig = {
        general: { name: 'support', emoji: '🎫', color: 0x5865F2 },
        report: { name: 'report', emoji: '🚨', color: 0xFF0000 },
        partner: { name: 'partner', emoji: '🤝', color: 0x00FF00 }
    };
    
    const config = ticketConfig[type];
    const staffRole = guild.roles.cache.find(r => r.name === 'Staff');
    
    const ticketChannel = await guild.channels.create({
        name: `${config.emoji}・${config.name}-${user.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
            { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
        ]
    });
    
    if (staffRole) {
        await ticketChannel.permissionOverwrites.create(staffRole, { ViewChannel: true, SendMessages: true });
    }
    
    const embed = createTicketEmbed(
        `${config.emoji} ${type.charAt(0).toUpperCase() + type.slice(1)} Ticket`,
        `Welcome ${user}. Staff will assist you shortly.\n\nPlease describe your issue while you wait.`,
        config.color
    );
    
    const pingMessage = await ticketChannel.send({ 
        content: staffRole ? `${staffRole}` : '@here',
        embeds: [embed], 
        components: createTicketButtons() 
    });
    
    ticketData.set(ticketChannel.id, {
        owner: user.id, type, claimed: null, createdAt: Date.now(), messageId: pingMessage.id
    });
    
    return ticketChannel;
}

client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    const oldTimeout = oldMember.communicationDisabledUntil;
    const newTimeout = newMember.communicationDisabledUntil;
    
    if (oldTimeout?.getTime() !== newTimeout?.getTime()) {
        const eventKey = `timeout-${newMember.id}-${Date.now()}`;
        if (processedEvents.has(eventKey)) return;
        processedEvents.add(eventKey);
        setTimeout(() => processedEvents.delete(eventKey), 10000);
        
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberUpdate, limit: 1 });
            const logEntry = auditLogs.entries.first();
            if (!logEntry || logEntry.target.id !== newMember.id) return;
            
            if (newTimeout && !oldTimeout) {
                const fields = [
                    { name: 'Staff', value: logEntry.executor.tag, inline: true },
                    { name: 'User', value: newMember.user.tag, inline: true },
                    { name: 'Expires', value: `<t:${Math.floor(newTimeout.getTime() / 1000)}:R>`, inline: false }
                ];
                if (logEntry.reason) fields.push({ name: 'Reason', value: logEntry.reason, inline: false });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔇 Member Muted', 0xFEE75C, fields);
            } else if (!newTimeout && oldTimeout) {
                const fields = [
                    { name: 'Staff', value: logEntry.executor.tag, inline: true },
                    { name: 'User', value: newMember.user.tag, inline: true }
                ];
                if (logEntry.reason) fields.push({ name: 'Reason', value: logEntry.reason, inline: false });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔊 Member Unmuted', 0x57F287, fields);
            }
        } catch (e) {}
    }
    
    const oldRoles = oldMember.roles.cache;
    const newRoles = newMember.roles.cache;
    
    if (newRoles.size > oldRoles.size) {
        const addedRole = newRoles.find(role => !oldRoles.has(role.id));
        if (addedRole) {
            const eventKey = `roleadd-${newMember.id}-${addedRole.id}`;
            if (processedEvents.has(eventKey)) return;
            processedEvents.add(eventKey);
            setTimeout(() => processedEvents.delete(eventKey), 10000);
            
            setTimeout(async () => {
                try {
                    const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberRoleUpdate, limit: 1 });
                    const logEntry = auditLogs.entries.first();
                    if (!logEntry || (Date.now() - logEntry.createdTimestamp) > 5000) return;
                    
                    const fields = [
                        { name: 'Staff', value: logEntry.executor.tag, inline: true },
                        { name: 'User', value: newMember.user.tag, inline: true },
                        { name: 'Role', value: addedRole.name, inline: true }
                    ];
                    await sendLog('₊🛡️╺╸staff-logs', guild, '📥 Role Added', 0x00FF00, fields);
                } catch (e) {}
            }, 1000);
        }
    }
    
    if (oldRoles.size > newRoles.size) {
        const removedRole = oldRoles.find(role => !newRoles.has(role.id));
        if (removedRole) {
            const eventKey = `roleremove-${newMember.id}-${removedRole.id}`;
            if (processedEvents.has(eventKey)) return;
            processedEvents.add(eventKey);
            setTimeout(() => processedEvents.delete(eventKey), 10000);
            
            setTimeout(async () => {
                try {
                    const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberRoleUpdate, limit: 1 });
                    const logEntry = auditLogs.entries.first();
                    if (!logEntry || (Date.now() - logEntry.createdTimestamp) > 5000) return;
                    
                    const fields = [
                        { name: 'Staff', value: logEntry.executor.tag, inline: true },
                        { name: 'User', value: newMember.user.tag, inline: true },
                        { name: 'Role', value: removedRole.name, inline: true }
                    ];
                    await sendLog('₊🛡️╺╸staff-logs', guild, '📤 Role Removed', 0xFF0000, fields);
                } catch (e) {}
            }, 1000);
        }
    }
});

client.on('guildMemberRemove', async (member) => {
    const guild = member.guild;
    if (guild.id !== GUILD_ID) return;
    
    const eventKey = `remove-${member.id}`;
    if (processedEvents.has(eventKey)) return;
    processedEvents.add(eventKey);
    setTimeout(() => processedEvents.delete(eventKey), 10000);
    
    setTimeout(async () => {
        try {
            const kickLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 1 });
            const kickLog = kickLogs.entries.first();
            if (kickLog && kickLog.target.id === member.id && (Date.now() - kickLog.createdTimestamp) < 10000) {
                const fields = [
                    { name: 'Staff', value: kickLog.executor.tag, inline: true },
                    { name: 'User', value: member.user.tag, inline: true }
                ];
                if (kickLog.reason) fields.push({ name: 'Reason', value: kickLog.reason, inline: false });
                await sendLog('₊🛡️╺╸staff-logs', guild, '👢 Member Kicked', 0xFFA500, fields);
                return;
            }
            
            const banLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 });
            const banLog = banLogs.entries.first();
            if (banLog && banLog.target.id === member.id && (Date.now() - banLog.createdTimestamp) < 10000) {
                const fields = [
                    { name: 'Staff', value: banLog.executor.tag, inline: true },
                    { name: 'User', value: member.user.tag, inline: true }
                ];
                if (banLog.reason) fields.push({ name: 'Reason', value: banLog.reason, inline: false });
                await sendLog('₊🛡️╺╸staff-logs', guild, '🔨 Member Banned', 0xFF0000, fields);
            }
        } catch (e) {}
    }, 1000);
});

client.on('guildBanRemove', async (ban) => {
    const guild = ban.guild;
    if (guild.id !== GUILD_ID) return;
    
    const eventKey = `unban-${ban.user.id}`;
    if (processedEvents.has(eventKey)) return;
    processedEvents.add(eventKey);
    setTimeout(() => processedEvents.delete(eventKey), 10000);
    
    setTimeout(async () => {
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanRemove, limit: 1 });
            const logEntry = auditLogs.entries.first();
            if (!logEntry || (Date.now() - logEntry.createdTimestamp) > 10000) return;
            
            const fields = [
                { name: 'Staff', value: logEntry.executor.tag, inline: true },
                { name: 'User', value: ban.user.tag, inline: true }
            ];
            if (logEntry.reason) fields.push({ name: 'Reason', value: logEntry.reason, inline: false });
            await sendLog('₊🛡️╺╸staff-logs', guild, '🔓 Member Unbanned', 0x00FF00, fields);
        } catch (e) {}
    }, 1000);
});

client.on('roleCreate', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    const eventKey = `rolecreate-${role.id}`;
    if (processedEvents.has(eventKey)) return;
    processedEvents.add(eventKey);
    setTimeout(() => processedEvents.delete(eventKey), 10000);
    
    setTimeout(async () => {
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleCreate, limit: 1 });
            const logEntry = auditLogs.entries.first();
            if (!logEntry) return;
            
            const fields = [
                { name: 'Staff', value: logEntry.executor.tag, inline: true },
                { name: 'Role', value: role.name, inline: true },
                { name: 'Color', value: role.hexColor, inline: true }
            ];
            await sendLog('₊🛡️╺╸staff-logs', guild, '✨ Role Created', 0x00FF00, fields);
        } catch (e) {}
    }, 1000);
});

client.on('roleDelete', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    const eventKey = `roledelete-${role.id}`;
    if (processedEvents.has(eventKey)) return;
    processedEvents.add(eventKey);
    setTimeout(() => processedEvents.delete(eventKey), 10000);
    
    setTimeout(async () => {
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 });
            const logEntry = auditLogs.entries.first();
            if (!logEntry) return;
            
            const fields = [
                { name: 'Staff', value: logEntry.executor.tag, inline: true },
                { name: 'Role', value: role.name, inline: true }
            ];
            await sendLog('₊🛡️╺╸staff-logs', guild, '🗑️ Role Deleted', 0xFF0000, fields);
        } catch (e) {}
    }, 1000);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    const msgKey = `${message.author.id}-${message.id}`;
    if (processedMessages.has(msgKey)) return;
    processedMessages.add(msgKey);
    setTimeout(() => processedMessages.delete(msgKey), 10000);
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    const member = guild.members.cache.get(message.author.id);
    if (!member) return;
    
    const afkEntry = afkUsers.get(message.author.id);
    if (afkEntry) {
        afkUsers.delete(message.author.id);
        message.channel.send(`Welcome back ${message.author}, removed AFK.`).then(m => setTimeout(() => m.delete(), 5000));
        try {
            await message.member.setNickname(message.member.displayName.replace('[AFK] ', ''));
        } catch (e) {}
    }
    
    message.mentions.users.forEach(async (user) => {
        const mentionedAfk = afkUsers.get(user.id);
        if (mentionedAfk) {
            message.channel.send(`${user.username} is AFK: ${mentionedAfk.reason}`).then(m => setTimeout(() => m.delete(), 5000));
        }
    });
    
    lastMessageMap.set(message.author.id, message.createdTimestamp);
    const presence = guild.presences.cache.get(message.author.id);
    updateUserActivity(message.author, presence, message.createdTimestamp);
    
    const xpResult = addXp(message.author.id, guild.id, Math.floor(Math.random() * 20) + 10);
    if (xpResult.leveledUp) {
        addBalance(message.author.id, 100);
        message.channel.send(`🎉 ${message.author} reached level ${xpResult.level}! +100 coins.`).then(m => setTimeout(() => m.delete(), 5000));
    }
    
    for (const [userId, keywords] of highlights) {
        if (userId === message.author.id) continue;
        keywords.forEach(keyword => {
            if (message.content.toLowerCase().includes(keyword.toLowerCase())) {
                message.author.send(`🔔 "${keyword}" mentioned in ${guild.name} #${message.channel.name}`).catch(() => {});
            }
        });
    }
    
    const cmd = customCommands.get(message.content.toLowerCase());
    if (cmd) {
        message.channel.send(cmd);
        return;
    }
    
    if (isExemptRole(member)) return;
    
    let violation = null;
    let foundWord = null;
    
    if (containsAtEveryone(message.content)) {
        violation = '@everyone or @here';
    } else if (containsInviteLink(message.content)) {
        violation = 'Discord invite';
    } else {
        foundWord = containsBadWord(message.content);
        if (foundWord && !isHelperRole(member)) {
            violation = `bad word`;
        }
    }
    
    if (violation) {
        await message.delete().catch(() => {});
        
        const warns = warningCount.get(message.author.id) || 0;
        const newWarns = warns + 1;
        warningCount.set(message.author.id, newWarns);
        
        let muteMinutes = newWarns === 1 ? 5 : newWarns === 2 ? 10 : 60;
        let warningMessage = newWarns === 1 ? `⚠️ Warning 1/3 - ${message.author}, ${violation}. Muted 5 min.` :
                            newWarns === 2 ? `⚠️ Warning 2/3 - ${message.author}, ${violation}. Muted 10 min.` :
                            `🚫 Final - ${message.author}, muted 1 hour.`;
        
        const warningMsg = await message.channel.send(warningMessage).catch(() => {});
        if (warningMsg) setTimeout(() => warningMsg.delete().catch(() => {}), 5000);
        
        const muteResult = await muteUser(member, muteMinutes, `Auto-mod: ${violation} (${newWarns}/3)`);
        
        if (!muteResult.success) {
            const errorMsg = await message.channel.send(`⚠️ Failed to mute ${message.author}.`).catch(() => {});
            if (errorMsg) setTimeout(() => errorMsg.delete().catch(() => {}), 5000);
        }
        
        const chatLogFields = [
            { name: 'User', value: message.author.tag, inline: true },
            { name: 'Violation', value: violation, inline: true },
            { name: 'Warning', value: `${newWarns}/3`, inline: true },
            { name: 'Mute', value: muteResult.success ? `${muteMinutes} min` : 'Failed', inline: true },
            { name: 'Channel', value: message.channel.name, inline: true },
            { name: 'Message', value: message.content.substring(0, 500) || '[No content]', inline: false }
        ];
        await sendLog('₊🖤╺╸chat-logs', guild, '🔇 Auto-Mod Mute', 0xFEE75C, chatLogFields);
        await sendLog('₊⚕️╺╸staff-chat', guild, 'Auto-Mod Action', 0xFF0000, chatLogFields);
    }
});

client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch();
    
    const starboardConfig = starboardMessages.get(reaction.message.guildId);
    if (!starboardConfig) return;
    
    if (reaction.emoji.name === '⭐') {
        const message = reaction.message;
        const starCount = message.reactions.cache.get('⭐')?.count || 0;
        
        if (starCount >= starboardConfig.threshold) {
            const starboardChannel = message.guild.channels.cache.get(starboardConfig.channelId);
            if (!starboardChannel) return;
            
            const existingStar = starboardConfig.messages.get(message.id);
            if (!existingStar) {
                const embed = new EmbedBuilder()
                    .setColor(0xFFD700)
                    .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })
                    .setDescription(message.content || '[No content]')
                    .addFields({ name: 'Source', value: `[Jump](${message.url})`, inline: true })
                    .setFooter({ text: `⭐ ${starCount}` })
                    .setTimestamp(message.createdTimestamp);
                
                if (message.attachments.size > 0) embed.setImage(message.attachments.first().url);
                
                const starMessage = await starboardChannel.send({ embeds: [embed] });
                starboardConfig.messages.set(message.id, starMessage.id);
            }
        }
    }
});

client.on('voiceStateUpdate', async (oldState, newState) => {
    const member = newState.member || oldState.member;
    if (!member || member.user.bot) return;
    
    if (!oldState.channelId && newState.channelId) {
        const channel = newState.channel;
        const voiceConfig = voiceChannels.get(channel.guild.id);
        if (!voiceConfig) return;
        
        const tempChannel = await channel.guild.channels.create({
            name: `${member.user.username}'s VC`,
            type: ChannelType.GuildVoice,
            parent: channel.parentId
        });
        
        await member.voice.setChannel(tempChannel);
        voiceChannels.set(`${channel.guild.id}-${tempChannel.id}`, { owner: member.id, channel: tempChannel.id });
        
        setTimeout(async () => {
            if (tempChannel.members.size === 0) {
                await tempChannel.delete();
                voiceChannels.delete(`${channel.guild.id}-${tempChannel.id}`);
            }
        }, 60000);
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

client.on('ready', async () => {
    console.log(`${client.user.tag} online`);
    
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    
    const commands = [
        new SlashCommandBuilder().setName('help').setDescription('Show all commands')
            .addStringOption(o => o.setName('category').setDescription('Command category').addChoices(
                { name: 'Moderation', value: 'mod' }, { name: 'Music', value: 'music' }, { name: 'Tickets', value: 'ticket' },
                { name: 'Utility', value: 'util' }, { name: 'Fun', value: 'fun' }, { name: 'Economy', value: 'eco' },
                { name: 'Leveling', value: 'level' }
            )),
        new SlashCommandBuilder().setName('activitycheck').setDescription('Check member activity')
            .addStringOption(o => o.setName('role').setDescription('Role to check').setRequired(true)
                .addChoices(...ROLES.map(r => ({ name: r, value: r })), { name: 'Helper', value: 'Helper' }, { name: 'Sr Helper', value: 'Sr Helper' })),
        new SlashCommandBuilder().setName('msg').setDescription('Send message as bot')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true))
            .addStringOption(o => o.setName('message').setDescription('Message content').setRequired(true)),
        new SlashCommandBuilder().setName('addemoji').setDescription('Add emoji to server')
            .addStringOption(o => o.setName('name').setDescription('Emoji name').setRequired(true))
            .addStringOption(o => o.setName('url').setDescription('Image URL').setRequired(true)),
        new SlashCommandBuilder().setName('setnick').setDescription('Set nickname')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true))
            .addStringOption(o => o.setName('nickname').setDescription('New nickname').setRequired(true)),
        new SlashCommandBuilder().setName('avatar').setDescription('Show avatar')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('server').setDescription('Server information'),
        new SlashCommandBuilder().setName('invites').setDescription('Check invites')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('ticketsetup').setDescription('Setup ticket system')
            .addChannelOption(o => o.setName('channel').setDescription('Ticket panel channel').setRequired(true)),
        new SlashCommandBuilder().setName('play').setDescription('Play music')
            .addStringOption(o => o.setName('song').setDescription('Song name or URL').setRequired(true)),
        new SlashCommandBuilder().setName('stop').setDescription('Stop music'),
        new SlashCommandBuilder().setName('skip').setDescription('Skip current song'),
        new SlashCommandBuilder().setName('queue').setDescription('Show queue'),
        new SlashCommandBuilder().setName('pause').setDescription('Pause music'),
        new SlashCommandBuilder().setName('resume').setDescription('Resume music'),
        new SlashCommandBuilder().setName('volume').setDescription('Set volume')
            .addIntegerOption(o => o.setName('level').setDescription('Volume level (1-200)').setRequired(true)),
        new SlashCommandBuilder().setName('nowplaying').setDescription('Show current song'),
        new SlashCommandBuilder().setName('lyrics').setDescription('Get lyrics')
            .addStringOption(o => o.setName('song').setDescription('Song name')),
        new SlashCommandBuilder().setName('loop').setDescription('Loop queue'),
        new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle queue'),
        new SlashCommandBuilder().setName('warn').setDescription('Warn a user')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true))
            .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),
        new SlashCommandBuilder().setName('warnings').setDescription('Check warnings')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('clearwarnings').setDescription('Clear warnings')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('lock').setDescription('Lock channel'),
        new SlashCommandBuilder().setName('unlock').setDescription('Unlock channel'),
        new SlashCommandBuilder().setName('slowmode').setDescription('Set slowmode')
            .addIntegerOption(o => o.setName('seconds').setDescription('Slowmode duration').setRequired(true)),
        new SlashCommandBuilder().setName('purge').setDescription('Delete messages')
            .addIntegerOption(o => o.setName('amount').setDescription('Number of messages').setRequired(true)),
        new SlashCommandBuilder().setName('tempban').setDescription('Temporary ban')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true))
            .addIntegerOption(o => o.setName('days').setDescription('Ban duration in days').setRequired(true))
            .addStringOption(o => o.setName('reason').setDescription('Reason')),
        new SlashCommandBuilder().setName('softban').setDescription('Ban and unban to clear messages')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true))
            .addStringOption(o => o.setName('reason').setDescription('Reason')),
        new SlashCommandBuilder().setName('userinfo').setDescription('User information')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('roleinfo').setDescription('Role information')
            .addRoleOption(o => o.setName('role').setDescription('Target role').setRequired(true)),
        new SlashCommandBuilder().setName('channelinfo').setDescription('Channel information')
            .addChannelOption(o => o.setName('channel').setDescription('Target channel')),
        new SlashCommandBuilder().setName('ping').setDescription('Bot latency'),
        new SlashCommandBuilder().setName('uptime').setDescription('Bot uptime'),
        new SlashCommandBuilder().setName('remind').setDescription('Set reminder')
            .addStringOption(o => o.setName('time').setDescription('Time (e.g., 2h, 30m)').setRequired(true))
            .addStringOption(o => o.setName('message').setDescription('Reminder message').setRequired(true)),
        new SlashCommandBuilder().setName('poll').setDescription('Create poll')
            .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true))
            .addStringOption(o => o.setName('options').setDescription('Options (separated by |)').setRequired(true)),
        new SlashCommandBuilder().setName('giveaway').setDescription('Start giveaway')
            .addStringOption(o => o.setName('duration').setDescription('Duration (e.g., 1h, 30m)').setRequired(true))
            .addIntegerOption(o => o.setName('winners').setDescription('Number of winners').setRequired(true))
            .addStringOption(o => o.setName('prize').setDescription('Prize').setRequired(true)),
        new SlashCommandBuilder().setName('stealemoji').setDescription('Steal emoji from another server')
            .addStringOption(o => o.setName('emoji').setDescription('Emoji to steal').setRequired(true))
            .addStringOption(o => o.setName('name').setDescription('New emoji name')),
        new SlashCommandBuilder().setName('level').setDescription('Check level')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('leaderboard').setDescription('XP leaderboard'),
        new SlashCommandBuilder().setName('daily').setDescription('Claim daily reward'),
        new SlashCommandBuilder().setName('balance').setDescription('Check balance')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('shop').setDescription('View shop'),
        new SlashCommandBuilder().setName('buy').setDescription('Buy item')
            .addStringOption(o => o.setName('item').setDescription('Item to buy').setRequired(true)),
        new SlashCommandBuilder().setName('rep').setDescription('Give reputation')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('marry').setDescription('Marry someone')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('divorce').setDescription('Divorce your partner'),
        new SlashCommandBuilder().setName('slot').setDescription('Play slot machine')
            .addIntegerOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true)),
        new SlashCommandBuilder().setName('blackjack').setDescription('Play blackjack')
            .addIntegerOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true)),
        new SlashCommandBuilder().setName('meme').setDescription('Get random meme'),
        new SlashCommandBuilder().setName('8ball').setDescription('Ask magic 8ball')
            .addStringOption(o => o.setName('question').setDescription('Your question').setRequired(true)),
        new SlashCommandBuilder().setName('customcommand').setDescription('Create custom command')
            .addStringOption(o => o.setName('name').setDescription('Command name').setRequired(true))
            .addStringOption(o => o.setName('response').setDescription('Command response').setRequired(true)),
        new SlashCommandBuilder().setName('reactionrole').setDescription('Create reaction role')
            .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true))
            .addStringOption(o => o.setName('message').setDescription('Message ID').setRequired(true))
            .addRoleOption(o => o.setName('role').setDescription('Role to assign').setRequired(true))
            .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true)),
        new SlashCommandBuilder().setName('autorole').setDescription('Set auto role')
            .addRoleOption(o => o.setName('role').setDescription('Role to assign').setRequired(true)),
        new SlashCommandBuilder().setName('sticky').setDescription('Create sticky message')
            .addStringOption(o => o.setName('message').setDescription('Sticky message content').setRequired(true)),
        new SlashCommandBuilder().setName('embed').setDescription('Create embed')
            .addStringOption(o => o.setName('title').setDescription('Embed title').setRequired(true))
            .addStringOption(o => o.setName('description').setDescription('Embed description').setRequired(true))
            .addStringOption(o => o.setName('color').setDescription('Hex color')),
        new SlashCommandBuilder().setName('announce').setDescription('Send announcement')
            .addStringOption(o => o.setName('message').setDescription('Announcement content').setRequired(true)),
        new SlashCommandBuilder().setName('voicemaster').setDescription('Create temp VC'),
        new SlashCommandBuilder().setName('voiceclaim').setDescription('Claim VC ownership'),
        new SlashCommandBuilder().setName('voicekick').setDescription('Kick from VC')
            .addUserOption(o => o.setName('user').setDescription('Target user').setRequired(true)),
        new SlashCommandBuilder().setName('starboard').setDescription('Setup starboard')
            .addChannelOption(o => o.setName('channel').setDescription('Starboard channel').setRequired(true))
            .addIntegerOption(o => o.setName('threshold').setDescription('Stars needed').setRequired(true)),
        new SlashCommandBuilder().setName('suggest').setDescription('Submit suggestion')
            .addStringOption(o => o.setName('suggestion').setDescription('Your suggestion').setRequired(true)),
        new SlashCommandBuilder().setName('apply').setDescription('Submit application')
            .addStringOption(o => o.setName('position').setDescription('Position applying for').setRequired(true))
            .addStringOption(o => o.setName('experience').setDescription('Your experience').setRequired(true))
            .addStringOption(o => o.setName('reason').setDescription('Why you want this position').setRequired(true)),
        new SlashCommandBuilder().setName('afk').setDescription('Set AFK status')
            .addStringOption(o => o.setName('reason').setDescription('AFK reason')),
        new SlashCommandBuilder().setName('quote').setDescription('Save message as quote')
            .addStringOption(o => o.setName('message_id').setDescription('Message ID to quote').setRequired(true)),
        new SlashCommandBuilder().setName('highlight').setDescription('Get notified for keywords')
            .addStringOption(o => o.setName('keyword').setDescription('Keyword to track').setRequired(true)),
        new SlashCommandBuilder().setName('ticketstats').setDescription('View ticket statistics')
            .addUserOption(o => o.setName('user').setDescription('Target user')),
        new SlashCommandBuilder().setName('ticketleaderboard').setDescription('Top ticket solvers')
    ];
    
    try {
        await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { body: commands.map(c => c.toJSON()) });
        console.log('Commands registered');
    } catch (e) {}
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        await guild.members.fetch();
        const guildInvites = await guild.invites.fetch();
        const inviteMap = new Map(guildInvites.map(i => [i.code, { inviter: i.inviter.id, uses: i.uses }]));
        invites.set(guild.id, inviteMap);
        
        guild.members.cache.forEach(member => {
            if (!member.user.bot) {
                const lastMsg = lastMessageMap.get(member.id) || null;
                const presence = guild.presences.cache.get(member.id);
                updateUserActivity(member.user, presence, lastMsg);
            }
        });
    }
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
            await interaction.reply({ content: `Ticket claimed by ${interaction.user}` });
        }
        
        if (interaction.customId === 'close_ticket') {
            if (ticket.owner !== interaction.user.id && !isStaff(interaction.member)) {
                return interaction.reply({ content: 'Only ticket owner or staff can close.', ephemeral: true });
            }
            
            if (ticket.claimed) {
                addPoints(ticket.claimed, 10);
                addBalance(ticket.owner, 50);
                addPoints(ticket.owner, 5);
            }
            
            const messages = await interaction.channel.messages.fetch({ limit: 100 });
            const transcript = messages.reverse().map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '[No content]'}`).join('\n');
            
            const transcriptChannel = interaction.guild.channels.cache.find(c => c.name === 'ticket-transcripts');
            if (transcriptChannel) {
                const buffer = Buffer.from(transcript, 'utf-8');
                const attachment = new AttachmentBuilder(buffer, { name: `ticket-${interaction.channel.name}.txt` });
                await transcriptChannel.send({ 
                    content: `Ticket ${interaction.channel.name} closed by ${interaction.user}`,
                    files: [attachment]
                });
            }
            
            await interaction.reply({ content: 'Closing ticket in 5 seconds...' });
            setTimeout(() => interaction.channel.delete(), 5000);
            ticketData.delete(interaction.channel.id);
        }
        
        if (interaction.customId === 'transcript_ticket') {
            const messages = await interaction.channel.messages.fetch({ limit: 100 });
            const transcript = messages.reverse().map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '[No content]'}`).join('\n');
            const buffer = Buffer.from(transcript, 'utf-8');
            const attachment = new AttachmentBuilder(buffer, { name: `transcript-${interaction.channel.name}.txt` });
            await interaction.reply({ files: [attachment], ephemeral: true });
        }
        
        if (interaction.customId === 'add_staff') {
            if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
            
            const modal = new ModalBuilder().setCustomId('add_staff_modal').setTitle('Add Staff to Ticket');
            const input = new TextInputBuilder().setCustomId('staff_id').setLabel('Staff User ID').setStyle(TextInputStyle.Short).setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
            await interaction.showModal(modal);
        }
        
        if (interaction.customId === 'priority_ticket') {
            if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
            
            const menu = new StringSelectMenuBuilder()
                .setCustomId('priority_select')
                .setPlaceholder('Select priority')
                .addOptions(
                    { label: 'Low', value: 'low', emoji: '🟢' },
                    { label: 'Medium', value: 'medium', emoji: '🟡' },
                    { label: 'High', value: 'high', emoji: '🟠' },
                    { label: 'Urgent', value: 'urgent', emoji: '🔴' }
                );
            await interaction.reply({ components: [new ActionRowBuilder().addComponents(menu)], ephemeral: true });
        }
    }
    
    if (interaction.isModalSubmit()) {
        if (interaction.customId === 'add_staff_modal') {
            const staffId = interaction.fields.getTextInputValue('staff_id');
            const member = await interaction.guild.members.fetch(staffId).catch(() => null);
            if (!member) return interaction.reply({ content: 'Invalid staff ID.', ephemeral: true });
            await interaction.channel.permissionOverwrites.create(member.id, { ViewChannel: true, SendMessages: true });
            await interaction.reply({ content: `Added ${member.user.tag} to ticket.` });
        }
    }
    
    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'priority_select') {
            const priority = interaction.values[0];
            await interaction.channel.setName(`${interaction.channel.name.split('・')[0]}・${priority}・${interaction.channel.name.split('・').slice(2).join('・')}`);
            await interaction.reply({ content: `Priority set to ${priority}` });
        }
        
        if (interaction.customId === 'ticket_menu') {
            const type = interaction.values[0];
            await interaction.deferReply({ ephemeral: true });
            const channel = await createTicket(interaction, type);
            await interaction.editReply({ content: `Ticket created: ${channel}` });
        }
    }
    
    if (!interaction.isCommand()) return;
    
    const interactionKey = `${interaction.commandName}-${interaction.user.id}-${Date.now()}`;
    if (processedInteractions.has(interactionKey)) return;
    processedInteractions.add(interactionKey);
    setTimeout(() => processedInteractions.delete(interactionKey), 5000);
    
    const { commandName } = interaction;
    
    if (commandName === 'help') {
        const category = interaction.options.getString('category');
        const embed = new EmbedBuilder().setColor(0x0099FF).setTimestamp();
        
        if (!category) {
            embed.setTitle('Command Categories').setDescription('Select a category for detailed commands:');
            embed.addFields(
                { name: '🛡️ Moderation', value: '`/help mod`', inline: true },
                { name: '🎵 Music', value: '`/help music`', inline: true },
                { name: '🎫 Tickets', value: '`/help ticket`', inline: true },
                { name: '🔧 Utility', value: '`/help util`', inline: true },
                { name: '🎮 Fun', value: '`/help fun`', inline: true },
                { name: '💰 Economy', value: '`/help eco`', inline: true },
                { name: '📊 Leveling', value: '`/help level`', inline: true }
            );
        } else {
            const commands = {
                mod: '/warn, /warnings, /clearwarnings, /lock, /unlock, /slowmode, /purge, /tempban, /softban',
                music: '/play, /stop, /skip, /queue, /pause, /resume, /volume, /nowplaying, /lyrics, /loop, /shuffle',
                ticket: '/ticketsetup, /ticketstats, /ticketleaderboard',
                util: '/userinfo, /roleinfo, /channelinfo, /server, /avatar, /ping, /uptime, /remind, /poll, /giveaway, /stealemoji, /addemoji, /setnick, /invites, /customcommand, /reactionrole, /autorole, /sticky, /embed, /announce, /starboard',
                fun: '/meme, /8ball, /marry, /divorce, /slot, /blackjack',
                eco: '/daily, /balance, /shop, /buy, /rep',
                level: '/level, /leaderboard'
            };
            
            embed.setTitle(`${category.charAt(0).toUpperCase() + category.slice(1)} Commands`).setDescription(commands[category] || 'No commands found.');
        }
        
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'activitycheck') {
        await interaction.deferReply();
        const roleName = interaction.options.getString('role');
        const targetRole = interaction.guild.roles.cache.find(r => r.name === roleName);
        if (!targetRole) return interaction.editReply(`Role "${roleName}" not found.`);
        
        const membersWithRole = targetRole.members.map(m => m).filter(m => !m.user.bot);
        if (membersWithRole.length === 0) return interaction.editReply(`No members with ${roleName} role.`);
        
        const online = [], idle = [], offline = [];
        for (const member of membersWithRole) {
            const presence = interaction.guild.presences.cache.get(member.id);
            const data = activityData.get(member.id) || { status: 'Unknown', lastActiveHours: 'Unknown', lastMsgHours: 'Unknown', messageCount: 0 };
            
            let icon = '⚫', cat = 'offline';
            if (presence) {
                if (presence.status === 'online') { icon = '🟢'; cat = 'online'; }
                else if (presence.status === 'idle') { icon = '🌙'; cat = 'idle'; }
                else if (presence.status === 'dnd') { icon = '🔴'; cat = 'online'; }
            }
            
            let badge = '';
            if (isHelperRole(member)) badge = member.roles.cache.some(r => r.name === SR_HELPER_ROLE) ? ' ⭐' : '';
            
            const info = { name: member.user.username + badge, status: `${icon} ${data.status}`, seen: data.lastActiveHours, msgs: data.messageCount };
            if (cat === 'online') online.push(info);
            else if (cat === 'idle') idle.push(info);
            else offline.push(info);
        }
        
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`Activity: ${roleName}`).setDescription(`${membersWithRole.length} members`).setTimestamp();
        
        let onlineList = online.slice(0, 20).map(m => `**${m.name}** - ${m.status}\nMsgs: ${m.msgs} | Seen: ${m.seen}`).join('\n\n') || 'None';
        if (online.length > 20) onlineList += `\n...${online.length - 20} more`;
        
        let idleList = idle.slice(0, 10).map(m => `**${m.name}** - ${m.status}\nMsgs: ${m.msgs} | Seen: ${m.seen}`).join('\n\n') || 'None';
        if (idle.length > 10) idleList += `\n...${idle.length - 10} more`;
        
        let offlineList = offline.slice(0, 10).map(m => `**${m.name}** - ${m.status}\nMsgs: ${m.msgs}`).join('\n\n') || 'None';
        if (offline.length > 10) offlineList += `\n...${offline.length - 10} more`;
        
        embed.addFields(
            { name: `🟢 Online (${online.length})`, value: onlineList },
            { name: `🌙 Idle (${idle.length})`, value: idleList },
            { name: `⚫ Offline (${offline.length})`, value: offlineList }
        );
        
        await interaction.editReply({ embeds: [embed] });
    }
    
    if (commandName === 'msg') {
        const target = interaction.options.getUser('user');
        const msg = interaction.options.getString('message');
        if (target.bot) return interaction.reply({ content: 'Cannot message bots.', ephemeral: true });
        await interaction.channel.send({ content: `📨 **${interaction.user.username}** → **${target.username}**: ${msg}` });
        await interaction.reply({ content: `Sent to ${target.username}.`, ephemeral: true });
    }
    
    if (commandName === 'addemoji') {
        const name = interaction.options.getString('name');
        const url = interaction.options.getString('url');
        try {
            const emoji = await interaction.guild.emojis.create({ attachment: url, name });
            await interaction.reply(`Added ${emoji}`);
        } catch (e) {
            await interaction.reply({ content: 'Failed to add emoji.', ephemeral: true });
        }
    }
    
    if (commandName === 'setnick') {
        const target = interaction.options.getMember('user');
        const nick = interaction.options.getString('nickname');
        if (!target.manageable) return interaction.reply({ content: 'Cannot modify this user.', ephemeral: true });
        await target.setNickname(nick);
        await interaction.reply(`Set ${target.user.username}'s nickname to ${nick}`);
    }
    
    if (commandName === 'avatar') {
        const target = interaction.options.getUser('user') || interaction.user;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`${target.username}'s Avatar`).setImage(target.displayAvatarURL({ size: 1024, dynamic: true }));
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'server') {
        const guild = interaction.guild;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(guild.name).setThumbnail(guild.iconURL())
            .addFields(
                { name: 'Owner', value: (await guild.fetchOwner()).user.tag, inline: true },
                { name: 'Members', value: `${guild.memberCount}`, inline: true },
                { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'Channels', value: `${guild.channels.cache.size}`, inline: true },
                { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'Boost Level', value: `${guild.premiumTier} (${guild.premiumSubscriptionCount} boosts)`, inline: true }
            );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'invites') {
        const target = interaction.options.getUser('user') || interaction.user;
        const count = invites.get(`${interaction.guild.id}-${target.id}`) || 0;
        await interaction.reply(`${target.username} has **${count}** invites.`);
    }
    
    if (commandName === 'ticketsetup') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const channel = interaction.options.getChannel('channel');
        
        const menu = new StringSelectMenuBuilder()
            .setCustomId('ticket_menu')
            .setPlaceholder('Select ticket type')
            .addOptions(
                { label: 'General Support', value: 'general', emoji: '🎫' },
                { label: 'Player Report', value: 'report', emoji: '🚨' },
                { label: 'Partnership Request', value: 'partner', emoji: '🤝' }
            );
        
        const embed = new EmbedBuilder().setColor(0x5865F2).setTitle('🎫 Support Tickets').setDescription('Select a ticket type below.').setTimestamp();
        
        await channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
        await interaction.reply({ content: `Ticket panel created in ${channel}`, ephemeral: true });
    }
    
    if (commandName === 'play') {
        const song = interaction.options.getString('song');
        const voiceChannel = interaction.member.voice.channel;
        if (!voiceChannel) return interaction.reply({ content: 'Join a VC first.', ephemeral: true });
        
        await interaction.deferReply();
        
        let connection = getVoiceConnection(interaction.guild.id);
        if (!connection) {
            connection = joinVoiceChannel({ channelId: voiceChannel.id, guildId: interaction.guild.id, adapterCreator: interaction.guild.voiceAdapterCreator });
        }
        
        const player = createAudioPlayer();
        let url = song;
        if (!ytdl.validateURL(song)) {
            const results = await ytSearch(song);
            if (!results.videos.length) return interaction.editReply('No results.');
            url = results.videos[0].url;
        }
        
        const stream = ytdl(url, { filter: 'audioonly' });
        const resource = createAudioResource(stream);
        player.play(resource);
        connection.subscribe(player);
        
        const info = await ytdl.getInfo(url);
        const embed = new EmbedBuilder().setColor(0x00FF00).setTitle('Now Playing').setDescription(`[${info.videoDetails.title}](${url})`).setThumbnail(info.videoDetails.thumbnails[0].url);
        
        await interaction.editReply({ embeds: [embed] });
        
        player.on(AudioPlayerStatus.Idle, () => {
            setTimeout(() => { if (connection) connection.destroy(); }, 180000);
        });
    }
    
    if (commandName === 'stop') {
        const connection = getVoiceConnection(interaction.guild.id);
        if (connection) { connection.destroy(); await interaction.reply('Stopped.'); }
        else { await interaction.reply({ content: 'Not playing.', ephemeral: true }); }
    }
    
    if (commandName === 'skip') {
        const connection = getVoiceConnection(interaction.guild.id);
        if (!connection) return interaction.reply({ content: 'Not playing.', ephemeral: true });
        connection.state.subscription.player.stop();
        await interaction.reply('Skipped.');
    }
    
    if (commandName === 'pause') {
        const connection = getVoiceConnection(interaction.guild.id);
        if (!connection) return interaction.reply({ content: 'Not playing.', ephemeral: true });
        connection.state.subscription.player.pause();
        await interaction.reply('Paused.');
    }
    
    if (commandName === 'resume') {
        const connection = getVoiceConnection(interaction.guild.id);
        if (!connection) return interaction.reply({ content: 'Not playing.', ephemeral: true });
        connection.state.subscription.player.unpause();
        await interaction.reply('Resumed.');
    }
    
    if (commandName === 'warn') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const reason = interaction.options.getString('reason');
        const warns = (warningCount.get(target.id) || 0) + 1;
        warningCount.set(target.id, warns);
        await interaction.reply(`Warned ${target.user.tag}. (${warns}/3)\nReason: ${reason}`);
    }
    
    if (commandName === 'warnings') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const warns = warningCount.get(target.id) || 0;
        await interaction.reply(`${target.user.tag} has **${warns}/3** warnings.`);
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
        await interaction.reply('Channel locked.');
    }
    
    if (commandName === 'unlock') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
        await interaction.reply('Channel unlocked.');
    }
    
    if (commandName === 'slowmode') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const seconds = interaction.options.getInteger('seconds');
        await interaction.channel.setRateLimitPerUser(seconds);
        await interaction.reply(`Slowmode set to ${seconds} seconds.`);
    }
    
    if (commandName === 'purge') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const amount = interaction.options.getInteger('amount');
        await interaction.channel.bulkDelete(amount, true);
        await interaction.reply({ content: `Deleted ${amount} messages.`, ephemeral: true });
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
    
    if (commandName === 'softban') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const target = interaction.options.getMember('user');
        const reason = interaction.options.getString('reason') || 'No reason';
        await target.ban({ days: 7, reason });
        await interaction.guild.members.unban(target.id);
        await interaction.reply(`Softbanned ${target.user.tag}.`);
    }
    
    if (commandName === 'userinfo') {
        const target = interaction.options.getMember('user') || interaction.member;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(target.user.tag).setThumbnail(target.user.displayAvatarURL())
            .addFields(
                { name: 'ID', value: target.id, inline: true },
                { name: 'Joined', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: 'Created', value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'Roles', value: `${target.roles.cache.filter(r => r.name !== '@everyone').map(r => r.name).join(', ') || 'None'}` }
            );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'roleinfo') {
        const role = interaction.options.getRole('role');
        const embed = new EmbedBuilder().setColor(role.color || 0x0099FF).setTitle(role.name)
            .addFields(
                { name: 'ID', value: role.id, inline: true },
                { name: 'Color', value: role.hexColor, inline: true },
                { name: 'Members', value: `${role.members.size}`, inline: true },
                { name: 'Position', value: `${role.position}`, inline: true }
            );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'channelinfo') {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`#${channel.name}`)
            .addFields(
                { name: 'ID', value: channel.id, inline: true },
                { name: 'Created', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true }
            );
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === 'ping') {
        const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        await interaction.editReply(`Pong! ${latency}ms | API: ${client.ws.ping}ms`);
    }
    
    if (commandName === 'uptime') {
        const uptime = Math.floor(client.uptime / 1000);
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        await interaction.reply(`Uptime: ${days}d ${hours}h ${minutes}m`);
    }
    
    if (commandName === 'level') {
        const target = interaction.options.getUser('user') || interaction.user;
        const key = `${interaction.guild.id}-${target.id}`;
        const level = userLevels.get(key) || 1;
        const xp = userXp.get(key) || 0;
        await interaction.reply(`${target.username} is level **${level}** (${xp}/${level * 500} XP)`);
    }
    
    if (commandName === 'leaderboard') {
        const entries = Array.from(userLevels.entries()).filter(([k]) => k.startsWith(interaction.guild.id)).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const list = await Promise.all(entries.map(async ([k, lvl], i) => {
            const userId = k.split('-')[1];
            const user = await client.users.fetch(userId).catch(() => null);
            return `${i + 1}. ${user?.username || 'Unknown'} - Level ${lvl}`;
        }));
        await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x0099FF).setTitle('XP Leaderboard').setDescription(list.join('\n') || 'No data')] });
    }
    
    if (commandName === 'daily') {
        const key = `daily-${interaction.user.id}`;
        const last = userBalance.get(key) || 0;
        if (Date.now() - last < 86400000) {
            const remaining = Math.floor((86400000 - (Date.now() - last)) / 3600000);
            return interaction.reply({ content: `Already claimed. Come back in ${remaining}h.`, ephemeral: true });
        }
        addBalance(interaction.user.id, 500);
        userBalance.set(key, Date.now());
        await interaction.reply('Claimed 500 daily coins!');
    }
    
    if (commandName === 'balance') {
        const target = interaction.options.getUser('user') || interaction.user;
        const bal = userBalance.get(target.id) || 0;
        await interaction.reply(`${target.username} has **${bal}** coins.`);
    }
    
    if (commandName === 'afk') {
        const reason = interaction.options.getString('reason') || 'AFK';
        afkUsers.set(interaction.user.id, { reason, time: new Date().toLocaleTimeString() });
        try {
            await interaction.member.setNickname(`[AFK] ${interaction.member.displayName}`);
        } catch (e) {}
        await interaction.reply(`AFK set: ${reason}`);
    }
    
    if (commandName === 'suggest') {
        const suggestion = interaction.options.getString('suggestion');
        const channel = interaction.guild.channels.cache.find(c => c.name === 'suggestions');
        if (!channel) return interaction.reply({ content: 'No suggestions channel.', ephemeral: true });
        
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`Suggestion #${suggestions.size + 1}`).setDescription(suggestion).setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() }).setTimestamp();
        const msg = await channel.send({ embeds: [embed] });
        await msg.react('✅');
        await msg.react('❌');
        suggestions.set(msg.id, { author: interaction.user.id, suggestion });
        await interaction.reply({ content: 'Suggestion submitted!', ephemeral: true });
    }
    
    if (commandName === 'apply') {
        const position = interaction.options.getString('position');
        const experience = interaction.options.getString('experience');
        const reason = interaction.options.getString('reason');
        
        const channel = interaction.guild.channels.cache.find(c => c.name === 'applications');
        if (!channel) return interaction.reply({ content: 'No applications channel.', ephemeral: true });
        
        const embed = new EmbedBuilder().setColor(0x00FF00).setTitle(`Application: ${position}`).addFields({ name: 'Applicant', value: interaction.user.tag, inline: true }, { name: 'Experience', value: experience, inline: false }, { name: 'Reason', value: reason, inline: false }).setTimestamp();
        
        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`app_accept_${interaction.user.id}`).setLabel('Accept').setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId(`app_deny_${interaction.user.id}`).setLabel('Deny').setStyle(ButtonStyle.Danger));
        
        await channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({ content: 'Application submitted!', ephemeral: true });
    }
    
    if (commandName === 'quote') {
        const msgId = interaction.options.getString('message_id');
        const msg = await interaction.channel.messages.fetch(msgId).catch(() => null);
        if (!msg) return interaction.reply({ content: 'Message not found.', ephemeral: true });
        
        quotes.set(`${interaction.user.id}-${Date.now()}`, { content: msg.content, author: msg.author.tag });
        await interaction.reply({ content: `Quote saved: "${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}"`, ephemeral: true });
    }
    
    if (commandName === 'highlight') {
        const keyword = interaction.options.getString('keyword');
        const userHighlights = highlights.get(interaction.user.id) || [];
        userHighlights.push(keyword);
        highlights.set(interaction.user.id, userHighlights);
        await interaction.reply({ content: `Tracking keyword: "${keyword}"`, ephemeral: true });
    }
    
    if (commandName === 'ticketstats') {
        const target = interaction.options.getUser('user') || interaction.user;
        const points = staffPoints.get(target.id) || 0;
        await interaction.reply(`${target.username} has **${points}** ticket points.`);
    }
    
    if (commandName === 'ticketleaderboard') {
        const entries = Array.from(staffPoints.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const list = await Promise.all(entries.map(async ([id, pts], i) => {
            const user = await client.users.fetch(id).catch(() => null);
            return `${i + 1}. ${user?.username || 'Unknown'} - ${pts} points`;
        }));
        await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x0099FF).setTitle('Ticket Leaderboard').setDescription(list.join('\n') || 'No data')] });
    }
    
    if (commandName === 'slot') {
        const bet = interaction.options.getInteger('bet');
        const bal = userBalance.get(interaction.user.id) || 0;
        if (bet > bal) return interaction.reply({ content: 'Insufficient coins.', ephemeral: true });
        
        const symbols = ['🍒', '🍋', '🍊', '🍇', '💎', '7️⃣'];
        const result = [symbols[Math.floor(Math.random() * symbols.length)], symbols[Math.floor(Math.random() * symbols.length)], symbols[Math.floor(Math.random() * symbols.length)]];
        const win = result[0] === result[1] && result[1] === result[2];
        const multiplier = result[0] === '💎' ? 10 : result[0] === '7️⃣' ? 5 : 3;
        
        if (win) {
            addBalance(interaction.user.id, bet * multiplier);
            await interaction.reply(`${result.join(' ')}\n🎉 You won ${bet * multiplier} coins!`);
        } else {
            addBalance(interaction.user.id, -bet);
            await interaction.reply(`${result.join(' ')}\n😢 You lost ${bet} coins.`);
        }
    }
    
    if (commandName === 'meme') {
        const memes = ['https://i.imgur.com/1.jpg', 'https://i.imgur.com/2.jpg'];
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle('Meme').setImage(memes[Math.floor(Math.random() * memes.length)]);
        await interaction.reply({ embeds: [embed] });
    }
    
    if (commandName === '8ball') {
        const responses = ['Yes.', 'No.', 'Maybe.', 'Ask again later.', 'Definitely.', 'Doubtful.'];
        await interaction.reply(`🎱 ${responses[Math.floor(Math.random() * responses.length)]}`);
    }
    
    if (commandName === 'marry') {
        const target = interaction.options.getUser('user');
        if (target.id === interaction.user.id) return interaction.reply({ content: 'Cannot marry yourself.', ephemeral: true });
        if (marriedUsers.has(interaction.user.id) || marriedUsers.has(target.id)) return interaction.reply({ content: 'Already married.', ephemeral: true });
        
        marriedUsers.set(interaction.user.id, target.id);
        marriedUsers.set(target.id, interaction.user.id);
        await interaction.reply(`💍 ${interaction.user.username} married ${target.username}!`);
    }
    
    if (commandName === 'divorce') {
        const partner = marriedUsers.get(interaction.user.id);
        if (!partner) return interaction.reply({ content: 'Not married.', ephemeral: true });
        
        marriedUsers.delete(interaction.user.id);
        marriedUsers.delete(partner);
        await interaction.reply(`💔 ${interaction.user.username} divorced.`);
    }
    
    if (commandName === 'customcommand') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const name = interaction.options.getString('name');
        const response = interaction.options.getString('response');
        customCommands.set(name, response);
        await interaction.reply({ content: `Command "${name}" created.`, ephemeral: true });
    }
    
    if (commandName === 'embed') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const title = interaction.options.getString('title');
        const description = interaction.options.getString('description');
        const color = interaction.options.getString('color') || '0099FF';
        
        const embed = new EmbedBuilder().setTitle(title).setDescription(description).setColor(parseInt(color, 16));
        await interaction.channel.send({ embeds: [embed] });
        await interaction.reply({ content: 'Embed sent.', ephemeral: true });
    }
    
    if (commandName === 'announce') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const message = interaction.options.getString('message');
        await interaction.channel.send(`📢 **Announcement**\n${message}`);
        await interaction.reply({ content: 'Announcement sent.', ephemeral: true });
    }
    
    if (commandName === 'starboard') {
        if (!isStaff(interaction.member)) return interaction.reply({ content: 'Staff only.', ephemeral: true });
        const channel = interaction.options.getChannel('channel');
        const threshold = interaction.options.getInteger('threshold');
        
        starboardMessages.set(interaction.guild.id, { channelId: channel.id, threshold, messages: new Map() });
        await interaction.reply(`Starboard set to ${channel} with ${threshold} stars.`);
    }
    
    if (commandName === 'voicemaster') {
        const voiceConfig = { enabled: true };
        voiceChannels.set(interaction.guild.id, voiceConfig);
        await interaction.reply('Voice master enabled.');
    }
    
    if (commandName === 'poll') {
        const question = interaction.options.getString('question');
        const options = interaction.options.getString('options').split('|').map(o => o.trim());
        
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(question).setDescription(options.map((o, i) => `${i + 1}. ${o}`).join('\n')).setTimestamp();
        const msg = await interaction.channel.send({ embeds: [embed] });
        
        for (let i = 0; i < options.length; i++) {
            await msg.react(`${i + 1}️⃣`);
        }
        
        await interaction.reply({ content: 'Poll created.', ephemeral: true });
    }
    
    if (commandName === 'remind') {
        const timeStr = interaction.options.getString('time');
        const message = interaction.options.getString('message');
        
        let ms = 0;
        if (timeStr.endsWith('m')) ms = parseInt(timeStr) * 60000;
        else if (timeStr.endsWith('h')) ms = parseInt(timeStr) * 3600000;
        else if (timeStr.endsWith('d')) ms = parseInt(timeStr) * 86400000;
        else ms = parseInt(timeStr) * 1000;
        
        setTimeout(async () => {
            await interaction.user.send(`🔔 Reminder: ${message}`).catch(() => {});
        }, ms);
        
        await interaction.reply({ content: `Reminder set for ${timeStr}.`, ephemeral: true });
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

setInterval(async () => {
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    for (const member of guild.members.cache.values()) {
        if (member.user.bot) continue;
        if (!isStaff(member) || isExemptRole(member)) continue;
        
        const lastMsg = lastMessageMap.get(member.id);
        if (!lastMsg) continue;
        
        const daysInactive = (Date.now() - lastMsg) / 86400000;
        
        if (daysInactive >= 7 && !inactiveNotified.get(member.id)) {
            try {
                await member.send(`📬 Activity reminder - inactive for ${Math.floor(daysInactive)} days.`);
                inactiveNotified.set(member.id, true);
            } catch (e) {}
        }
    }
}, 86400000);

client.login(TOKEN);
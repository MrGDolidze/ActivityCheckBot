const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, AuditLogEvent } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;

const ROLES = ['Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin', 'Jr Developer', 'Developer', 'Sr Developer', 'Co Manager', 'Manager', 'Senior Manager', 'Co Owner', 'Owner'];
const HELPER_ROLE = 'Helper';
const SR_HELPER_ROLE = 'Sr Helper';
const MUTED_ROLE_NAME = 'Muted';

// Bad words list
const BAD_WORDS = ['damn', 'crap', 'piss', 'screw', 'suck', 'jerk', 'idiot', 'stupid', 'dumb', 'moron', 'trash', 'garbage', 'loser', 'freak', 'weirdo', 'nuts', 'psycho', 'bastard', 'fuck', 'asshole', 'bullshit', 'dipshit', 'douche', 'douchebag', 'jackass', 'prick', 'scumbag', 'shit', 'shitty', 'shithead', 'freaking', 'frigging', 'goddamn', 'bitch', 'bitchy', 'arse', 'bugger', 'bollocks', 'wanker', 'twat', 'numbnuts', 'nitwit', 'dimwit', 'pisshead', 'crapface', 'dirtbag', 'slimeball', 'tool', 'clown', 'airhead', 'blockhead', 'bonehead', 'meathead', 'loudmouth', 'bigmouth', 'smartass', 'n1gger', 'n1gg3r', 'n1gga', 'nigg3r', 'n1gg4', 'nigg4', 'nigga', 'f4g', 'f4gg0t', 'f4ggot', 'b1tch', 'b1tch3', 'sh1t', 'sh1tty', '5hit', 'fuck1ng', 'fuck3r', '4ss', '4sshole', 'd1ck', 'd1ckhead', 'cunt', 'cun7', 'wh0re', 'slut', 'p3nis', 'v4gina', 'p0rn', 'r4p3', 'm0therfucker', 'c0ck', 'c0cksucker', 'pussy', 't1ts', 'b00bs', 'dumb4ss', 'j3rk', 'stfu', 'kys', 'retard', 'r3tard', 'autist', 'g4y', 'h0m0', 'tr4nny', 'f4t', 'ug1y', 'stup1d', 'id10t', 'm0r0n', 'l4me', 'w3ird0', 'fre4k', 'cr4p', 'h3ll', 'd4mn', 'b4stard', 'pr1ck', 'd0uche', 'scumb4g', 'a55', 'a55hole', 'biatch', 'w4nker', 'b0llocks', 'tw4t', 'p1ss', 'shite', 'f00k', 'cnt', 'fgt', 'btch', 'sht', 'dck', 'pssy', 'assh0le', 'you suck', 'u suck', 'f u', 'f off', 'go die', 'go kys', 'piece of shit', 'suck my', 'eat shit', 'shut up', 'stfu', 'wtf', 'mother f', 'son of a', 'nígger', 'fúck', 'shít', 'áss', 'díck', 'fucktard', 'shitbag', 'assclown', 'dickwad', 'cuntbag', 'bitchass', 'douchenozzle', 'fuk', 'shyt', 'bich', 'azz', 'dik', 'pusy', 'feg', 'retrd', 'hommo', 'whorre', 'slt', 'f*ck', 'sh*t', 'b*tch', 'a**', 'd*ck', 'p*ssy', 'c*nt', 'n*gger', 'f*g', 'f.u.c.k', 's.h.i.t', 'b.i.t.c.h', 'a.s.s', 'd.i.c.k', 'c.u.n.t', 'n.i.g.g.e.r', 'fuckoff', 'fuckyou', 'shithead', 'asshat', 'effing', 'friggin', 'frickin', 'dang', 'darn', 'heck', 'wiseass', 'jerkface', 'deadbeat', 'lowlife', 'cheapskate', 'tightwad', 'freeloader', 'backstabber', 'scum', 'arsehole', 'asshat', 'asswipe', 'ballbuster', 'barf', 'birdbrain', 'bozo', 'brat', 'bum', 'butt', 'butthead', 'chump', 'creep', 'crud', 'dork', 'doofus', 'dingbat', 'dirtball', 'dodo', 'donkey', 'dope', 'drip', 'dunce', 'fathead', 'flake', 'fool', 'freakshow', 'gasbag', 'goof', 'goon', 'grouch', 'halfwit', 'hardhead', 'hater', 'hillbilly', 'hog', 'hooligan', 'hothead', 'ignoramus', 'imbecile', 'jackwagon', 'joker', 'klutz', 'lamebrain', 'louse', 'lunatic', 'meatball', 'misfit', 'moocher', 'numbskull', 'oddball', 'oaf', 'pain', 'peabrain', 'pest', 'pig', 'pinhead', 'rat', 'reject', 'rotten', 'savage', 'scatterbrain', 'screwball', 'scuzz', 'simpleton', 'skunk', 'slob', 'slug', 'snake', 'snob', 'snoop', 'spineless', 'stink', 'stiff', 'sucker', 'swine', 'twerp', 'twit', 'weasel', 'whiner', 'windbag', 'wiseguy', 'zero', 'zombie', 'numbwit', 'flunky', 'yes-man', 'copycat', 'trashbag', 'scoundrel', 'villain', 'troublemaker', 'miscreant', 'knucklehead', 'bonebrain', 'chucklehead', 'dipstick', 'dumbbell', 'featherbrain', 'goofus', 'nincompoop', 'pillock', 'berk', 'muppet', 'plonker', 'prat', 'sod', 'numpty', 'daftie', 'eejit', 'gobshite', 'gormless', 'tosspot', 'wazzock', 'smp'];

const ALLOWED_BAD_WORDS = ['hell'];

const DISCORD_INVITE_PATTERNS = [/discord\.gg\/\S+/gi, /discord\.com\/invite\/\S+/gi, /discordapp\.com\/invite\/\S+/gi, /dsc\.gg\/\S+/gi, /discord\.me\/\S+/gi];

let activityData = new Map();
let lastMessageMap = new Map();
let warningCount = new Map();
let inactiveNotified = new Map();
let muteTimers = new Map();
let processedLogs = new Set(); // Prevent duplicate logs

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildPresences, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages, GatewayIntentBits.GuildModeration]
});

// Helper functions
function isExemptRole(member) {
    const exemptRoles = ['Manager', 'Senior Manager', 'Co Owner', 'Owner'];
    return member.roles.cache.some(role => exemptRoles.includes(role.name));
}

function isHelperRole(member) {
    return member.roles.cache.some(role => role.name === HELPER_ROLE || role.name === SR_HELPER_ROLE);
}

function isAllowedWord(word) {
    return ALLOWED_BAD_WORDS.includes(word.toLowerCase());
}

function containsBadWord(message) {
    const words = message.toLowerCase().split(/\s+/);
    for (const word of words) {
        const cleanWord = word.replace(/[^\w]/g, '');
        for (const badWord of BAD_WORDS) {
            if (cleanWord === badWord.toLowerCase()) {
                if (isAllowedWord(badWord)) return null;
                return badWord;
            }
        }
    }
    for (const badWord of BAD_WORDS) {
        if (badWord.includes(' ')) {
            const pattern = new RegExp(`\\b${badWord.replace(/ /g, '\\s+')}\\b`, 'i');
            if (pattern.test(message.toLowerCase())) {
                if (isAllowedWord(badWord)) return null;
                return badWord;
            }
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

// Staff log function - simplified
async function sendStaffLog(guild, title, color, fields) {
    try {
        const logChannel = guild.channels.cache.find(c => c.name === '₊🛡️╺╸staff-logs');
        if (!logChannel) return;
        
        const embed = new EmbedBuilder().setColor(color).setTitle(title).setTimestamp();
        for (const field of fields) {
            embed.addFields({ name: field.name, value: field.value, inline: field.inline || false });
        }
        
        await logChannel.send({ embeds: [embed] });
    } catch (error) {
        console.error('Failed to send staff log:', error);
    }
}

async function getOrCreateMutedRole(guild) {
    let mutedRole = guild.roles.cache.find(role => role.name === MUTED_ROLE_NAME);
    if (!mutedRole) {
        try {
            mutedRole = await guild.roles.create({ name: MUTED_ROLE_NAME, color: '#818386', permissions: [] });
            guild.channels.cache.forEach(async (channel) => {
                await channel.permissionOverwrites.create(mutedRole, { SendMessages: false, AddReactions: false, Speak: false });
            });
        } catch (error) {
            console.error('Failed to create muted role:', error);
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
            } catch (timeoutError) {}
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
                if (member.roles.cache.has(mutedRole.id)) {
                    await member.roles.remove(mutedRole, 'Mute duration expired');
                }
                muteTimers.delete(member.id);
            } catch (error) {}
        }, durationMinutes * 60 * 1000);
        
        muteTimers.set(member.id, timer);
        return { success: true, method: 'role' };
    } catch (error) {
        return { success: false, method: 'none' };
    }
}

// ==================== SIMPLE STAFF AUDIT LOGS ====================

// Timeout/Mute Log
client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    const oldTimeout = oldMember.communicationDisabledUntil;
    const newTimeout = newMember.communicationDisabledUntil;
    
    if (oldTimeout?.getTime() === newTimeout?.getTime()) return;
    
    const logKey = `timeout-${newMember.id}-${Date.now()}`;
    if (processedLogs.has(logKey)) return;
    processedLogs.add(logKey);
    setTimeout(() => processedLogs.delete(logKey), 5000);
    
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
            await sendStaffLog(guild, '🔇 Member Muted', 0xFEE75C, fields);
        } else if (!newTimeout && oldTimeout) {
            const fields = [
                { name: 'Staff', value: logEntry.executor.tag, inline: true },
                { name: 'User', value: newMember.user.tag, inline: true }
            ];
            if (logEntry.reason) fields.push({ name: 'Reason', value: logEntry.reason, inline: false });
            await sendStaffLog(guild, '🔊 Member Unmuted', 0x57F287, fields);
        }
    } catch (error) {}
});

// Kick and Ban Logs
client.on('guildMemberRemove', async (member) => {
    const guild = member.guild;
    if (guild.id !== GUILD_ID) return;
    
    const logKey = `remove-${member.id}-${Date.now()}`;
    if (processedLogs.has(logKey)) return;
    processedLogs.add(logKey);
    setTimeout(() => processedLogs.delete(logKey), 5000);
    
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
                await sendStaffLog(guild, '👢 Member Kicked', 0xFFA500, fields);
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
                await sendStaffLog(guild, '🔨 Member Banned', 0xFF0000, fields);
            }
        } catch (error) {}
    }, 1000);
});

// Unban Log
client.on('guildBanRemove', async (ban) => {
    const guild = ban.guild;
    if (guild.id !== GUILD_ID) return;
    
    const logKey = `unban-${ban.user.id}-${Date.now()}`;
    if (processedLogs.has(logKey)) return;
    processedLogs.add(logKey);
    setTimeout(() => processedLogs.delete(logKey), 5000);
    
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
            await sendStaffLog(guild, '🔓 Member Unbanned', 0x00FF00, fields);
        } catch (error) {}
    }, 1000);
});

// Role Add/Remove
client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    const oldRoles = oldMember.roles.cache;
    const newRoles = newMember.roles.cache;
    
    // Role added
    if (newRoles.size > oldRoles.size) {
        const addedRole = newRoles.find(role => !oldRoles.has(role.id));
        if (!addedRole) return;
        
        const logKey = `roleadd-${newMember.id}-${addedRole.id}`;
        if (processedLogs.has(logKey)) return;
        processedLogs.add(logKey);
        setTimeout(() => processedLogs.delete(logKey), 5000);
        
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
                await sendStaffLog(guild, '📥 Role Added', 0x00FF00, fields);
            } catch (error) {}
        }, 1000);
    }
    
    // Role removed
    if (oldRoles.size > newRoles.size) {
        const removedRole = oldRoles.find(role => !newRoles.has(role.id));
        if (!removedRole) return;
        
        const logKey = `roleremove-${newMember.id}-${removedRole.id}`;
        if (processedLogs.has(logKey)) return;
        processedLogs.add(logKey);
        setTimeout(() => processedLogs.delete(logKey), 5000);
        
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
                await sendStaffLog(guild, '📤 Role Removed', 0xFF0000, fields);
            } catch (error) {}
        }, 1000);
    }
});

// Role Create
client.on('roleCreate', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    const logKey = `rolecreate-${role.id}`;
    if (processedLogs.has(logKey)) return;
    processedLogs.add(logKey);
    setTimeout(() => processedLogs.delete(logKey), 5000);
    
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
            await sendStaffLog(guild, '✨ Role Created', 0x00FF00, fields);
        } catch (error) {}
    }, 1000);
});

// Role Delete
client.on('roleDelete', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    const logKey = `roledelete-${role.id}`;
    if (processedLogs.has(logKey)) return;
    processedLogs.add(logKey);
    setTimeout(() => processedLogs.delete(logKey), 5000);
    
    setTimeout(async () => {
        try {
            const auditLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 });
            const logEntry = auditLogs.entries.first();
            if (!logEntry) return;
            
            const fields = [
                { name: 'Staff', value: logEntry.executor.tag, inline: true },
                { name: 'Role', value: role.name, inline: true }
            ];
            await sendStaffLog(guild, '🗑️ Role Deleted', 0xFF0000, fields);
        } catch (error) {}
    }, 1000);
});

// ==================== END OF AUDIT LOGS ====================

function updateUserActivity(user, presence, lastMessageTime = null) {
    const now = Date.now();
    let status = 'Inactive';
    let lastActive = activityData.get(user.id)?.lastActive || now;
    let lastMsg = activityData.get(user.id)?.lastMessage || null;
    let messageCount = activityData.get(user.id)?.messageCount || 0;
    let lastMessageContent = activityData.get(user.id)?.lastMessageContent || null;
    let lastMessageChannel = activityData.get(user.id)?.lastMessageChannel || null;
    
    if (lastMessageTime) {
        lastMsg = lastMessageTime;
        if (lastMsg > lastActive) lastActive = lastMsg;
        messageCount++;
    }
    
    if (presence) {
        const isOnline = presence.status === 'online' || presence.status === 'idle' || presence.status === 'dnd';
        const isPlaying = presence.activities.some(a => a.type === 0);
        const isStreaming = presence.activities.some(a => a.type === 1);
        const isListening = presence.activities.some(a => a.type === 2);
        const hasVoiceActivity = presence.clientStatus && Object.keys(presence.clientStatus).length > 0;
        
        if (isOnline) {
            status = 'Active';
            lastActive = now;
            if (isPlaying) status = '🎮 Gaming';
            if (isStreaming) status = '📺 Streaming';
            if (isListening) status = '🎵 Listening';
            if (hasVoiceActivity) status = '🎤 In Voice';
            if (presence.status === 'dnd') status = '🔴 Do Not Disturb';
            if (presence.status === 'idle') status = '🌙 Idle';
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
    
    activityData.set(user.id, { username: user.username, lastActive, lastMessage: lastMsg, status, lastActiveHours, lastMsgHours, userId: user.id, messageCount, lastMessageContent, lastMessageChannel });
}

client.on('ready', async () => {
    console.log(`${client.user.tag} is online`);
    
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    
    const activityCommand = new SlashCommandBuilder()
        .setName('activitycheck')
        .setDescription('Check active members in a specific role')
        .addStringOption(option => option.setName('role').setDescription('The role to check').setRequired(true)
            .addChoices(...ROLES.map(role => ({ name: role, value: role })), { name: 'Helper', value: 'Helper' }, { name: 'Sr Helper', value: 'Sr Helper' }));
    
    const msgCommand = new SlashCommandBuilder()
        .setName('msg')
        .setDescription('Send a message to a user in chat')
        .addUserOption(option => option.setName('user').setDescription('The user to message').setRequired(true))
        .addStringOption(option => option.setName('message').setDescription('The message to send').setRequired(true));
    
    try {
        await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { body: [activityCommand.toJSON(), msgCommand.toJSON()] });
        console.log('Slash commands registered');
    } catch (error) {}
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        await guild.members.fetch();
        guild.members.cache.forEach(member => {
            if (!member.user.bot) {
                const lastMsg = lastMessageMap.get(member.id) || null;
                const presence = guild.presences.cache.get(member.id);
                updateUserActivity(member.user, presence, lastMsg);
            }
        });
        console.log('Initial activity data loaded');
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    const member = guild.members.cache.get(message.author.id);
    if (!member) return;
    
    lastMessageMap.set(message.author.id, message.createdTimestamp);
    
    const userData = activityData.get(message.author.id) || {};
    userData.lastMessageContent = message.content.substring(0, 100);
    userData.lastMessageChannel = message.channel.name;
    activityData.set(message.author.id, userData);
    
    const presence = guild.presences.cache.get(message.author.id);
    updateUserActivity(message.author, presence, message.createdTimestamp);
    
    if (isExemptRole(member)) return;
    
    let violation = null;
    let foundWord = null;
    
    if (containsAtEveryone(message.content)) {
        violation = '@everyone or @here mention';
    } else if (containsInviteLink(message.content)) {
        violation = 'Discord invite link';
    } else {
        foundWord = containsBadWord(message.content);
        if (foundWord && !isHelperRole(member)) {
            violation = `bad word: "${foundWord}"`;
        }
    }
    
    if (violation) {
        await message.delete().catch(() => {});
        
        const warns = warningCount.get(message.author.id) || 0;
        const newWarns = warns + 1;
        warningCount.set(message.author.id, newWarns);
        
        let muteMinutes = newWarns === 1 ? 5 : newWarns === 2 ? 10 : 60;
        let warningMessage = newWarns === 1 ? `⚠️ Warning 1/3 - ${message.author}, you used ${violation}. Muted for 5 minutes.` :
                            newWarns === 2 ? `⚠️ Warning 2/3 - ${message.author}, you used ${violation} again. Muted for 10 minutes.` :
                            `🚫 Final Warning - ${message.author}, muted for 1 hour.`;
        
        const warningMsg = await message.channel.send(warningMessage).catch(() => {});
        if (warningMsg) setTimeout(() => warningMsg.delete().catch(() => {}), 5000);
        
        const muteResult = await muteUser(member, muteMinutes, `Auto-mod: ${violation} (Warning ${newWarns}/3)`);
        
        if (!muteResult.success) {
            const errorMsg = await message.channel.send(`⚠️ Failed to mute ${message.author}.`).catch(() => {});
            if (errorMsg) setTimeout(() => errorMsg.delete().catch(() => {}), 5000);
        }
        
        const logChannel = guild.channels.cache.find(c => c.name === '₊⚕️╺╸staff-chat');
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('Auto-Mod Action')
                .addFields({ name: 'User', value: message.author.tag, inline: true }, { name: 'Violation', value: violation, inline: true }, { name: 'Warning', value: `${newWarns}/3`, inline: true }, { name: 'Mute', value: muteResult.success ? `${muteMinutes} min` : 'Failed', inline: true }, { name: 'Channel', value: message.channel.name, inline: true }, { name: 'Message', value: message.content.substring(0, 500) || '[No content]', inline: false })
                .setTimestamp();
            await logChannel.send({ embeds: [embed] });
        }
    }
});

client.on('presenceUpdate', (oldPresence, newPresence) => {
    if (newPresence && newPresence.user && !newPresence.user.bot) {
        const lastMsg = lastMessageMap.get(newPresence.user.id) || null;
        updateUserActivity(newPresence.user, newPresence, lastMsg);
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

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;
    
    if (interaction.commandName === 'activitycheck') {
        await interaction.deferReply();
        
        const roleName = interaction.options.getString('role');
        const guild = interaction.guild;
        const targetRole = guild.roles.cache.find(role => role.name === roleName);
        if (!targetRole) return interaction.editReply(`Role "${roleName}" not found.`);
        
        const membersWithRole = targetRole.members.map(m => m).filter(m => !m.user.bot);
        if (membersWithRole.length === 0) return interaction.editReply(`No members found with the ${roleName} role.`);
        
        const onlineMembers = [], idleMembers = [], offlineMembers = [];
        
        for (const member of membersWithRole) {
            const presence = guild.presences.cache.get(member.id);
            const userData = activityData.get(member.id);
            
            if (!userData) {
                const lastMsg = lastMessageMap.get(member.id) || null;
                updateUserActivity(member.user, presence, lastMsg);
            }
            
            const currentData = activityData.get(member.id) || { status: 'Unknown', lastActiveHours: 'Unknown', lastMsgHours: 'Unknown', lastActive: Date.now(), messageCount: 0, lastMessageContent: null, lastMessageChannel: null };
            
            let statusIcon = '⚫', category = 'offline';
            if (presence) {
                if (presence.status === 'online') { statusIcon = '🟢'; category = 'online'; }
                else if (presence.status === 'idle') { statusIcon = '🌙'; category = 'idle'; }
                else if (presence.status === 'dnd') { statusIcon = '🔴'; category = 'online'; }
            }
            
            let activityText = currentData.status === 'Active' ? '🟢 Online' : currentData.status;
            let helperBadge = '';
            if (isHelperRole(member)) {
                helperBadge = member.roles.cache.some(r => r.name === SR_HELPER_ROLE) ? ' 🆘⭐' : ' 🆘';
            }
            
            const memberInfo = { name: member.user.username + helperBadge, status: `${statusIcon} ${activityText}`, lastSeen: currentData.lastActiveHours, lastMessage: currentData.lastMsgHours, category, id: member.id, messageCount: currentData.messageCount || 0, lastMessageContent: currentData.lastMessageContent, lastMessageChannel: currentData.lastMessageChannel };
            
            if (category === 'online') onlineMembers.push(memberInfo);
            else if (category === 'idle') idleMembers.push(memberInfo);
            else offlineMembers.push(memberInfo);
        }
        
        const embed = new EmbedBuilder().setColor(0x0099FF).setTitle(`📊 Activity Check: ${roleName}`).setDescription(`${membersWithRole.length} total members`).setTimestamp().setFooter({ text: `Requested by ${interaction.user.username}` });
        
        let onlineList = onlineMembers.slice(0, 20).map(m => `**${m.name}** - ${m.status}\n└ Msgs: ${m.messageCount} | Seen: ${m.lastSeen}`).join('\n\n') || 'No online members';
        if (onlineMembers.length > 20) onlineList += `\n*...and ${onlineMembers.length - 20} more*`;
        
        let idleList = idleMembers.slice(0, 10).map(m => `**${m.name}** - ${m.status}\n└ Msgs: ${m.messageCount} | Seen: ${m.lastSeen}`).join('\n\n') || 'No idle members';
        if (idleMembers.length > 10) idleList += `\n*...and ${idleMembers.length - 10} more*`;
        
        let offlineList = offlineMembers.slice(0, 10).map(m => `**${m.name}** - ${m.status}\n└ Last msg: ${m.lastMessage}`).join('\n\n') || 'No offline members';
        if (offlineMembers.length > 10) offlineList += `\n*...and ${offlineMembers.length - 10} more*`;
        
        embed.addFields({ name: `🟢 Online (${onlineMembers.length})`, value: onlineList, inline: false }, { name: `🌙 Idle (${idleMembers.length})`, value: idleList, inline: false }, { name: `⚫ Offline (${offlineMembers.length})`, value: offlineList, inline: false });
        
        await interaction.editReply({ embeds: [embed] });
    }
    
    if (interaction.commandName === 'msg') {
        const targetUser = interaction.options.getUser('user');
        const messageContent = interaction.options.getString('message');
        
        if (targetUser.bot) return interaction.reply({ content: 'You cannot message a bot.', ephemeral: true });
        if (targetUser.id === client.user.id) return interaction.reply({ content: 'You cannot message me.', ephemeral: true });
        
        await interaction.channel.send({ content: `📨 **${interaction.user.username}** -> **${targetUser.username}**: ${messageContent}` });
        await interaction.reply({ content: `✅ Message sent to ${targetUser.username}.`, ephemeral: true });
    }
});

client.login(TOKEN);
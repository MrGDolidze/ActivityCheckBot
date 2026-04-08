const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, AuditLogEvent } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;

const ROLES = [
    'Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin',
    'Jr Developer', 'Developer', 'Sr Developer',
    'Co Manager', 'Manager', 'Senior Manager',
    'Co Owner', 'Owner'
];

// Helper roles
const HELPER_ROLE = 'Helper';
const SR_HELPER_ROLE = 'Sr Helper';
const MUTED_ROLE_NAME = 'Muted'; // Role for muted users

// Words that are allowed as substrings (won't trigger filter)
const ALLOWED_SUBSTRINGS = ['hello', 'hellos', 'helloo', 'hellooo', 'shell', 'hellfire', 'hellhound'];

// Bad words with word boundaries - only matches whole words
const BAD_WORDS = [
    'damn', 'crap', 'piss', 'screw', 'suck', 'jerk', 'idiot', 'stupid', 'dumb', 'moron', 
    'trash', 'garbage', 'loser', 'freak', 'weirdo', 'nuts', 'psycho', 'bastard', 'fuck', 
    'asshole', 'bullshit', 'bullshitters', 'craphead', 'dipshit', 'douche', 'douchebag', 
    'jackass', 'prick', 'scumbag', 'shit', 'shitty', 'shithead', 'freaking', 'frigging', 
    'goddamn', 'bitch', 'bitchy', 'arse', 'bugger', 'bollocks', 'wanker', 'twat', 'numbnuts', 
    'nitwit', 'dimwit', 'pisshead', 'crapface', 'dirtbag', 'slimeball', 'tool', 'clown', 
    'airhead', 'blockhead', 'bonehead', 'meathead', 'loudmouth', 'bigmouth', 'smartass', 
    'n1gger', 'n1gg3r', 'n1gga', 'n1gg3r', 'nigg3r', 'n1gg4', 'nigg4', 'nigga',
    'n1g3r', 'n1ger', 'nig3r', 'n1g3r', 'n1g4', 'nig4',
    'l0ser', 'l0s3r', 'lozer', 'lo5er', 'los3r', 'l0zer',
    'f4g', 'f4gg0t', 'f4ggot', 'fagg0t', 'f4g0t',
    'b1tch', 'b1tch3', 'b1tch3s', 'b1tche5', 'b17ch',
    'sh1t', 'sh1tty', 'sh1thead', 'sh1tty', '5hit', '5h1t',
    'fuck1ng', 'fuck1n', 'fuck3r', 'fuck3d', 'phuck', 'phuk',
    '4ss', '4sshole', '4sshat', '4sswipe', 'azz', 'azzhole',
    'd1ck', 'd1k', 'd1ckhead', 'dickh3ad',
    'cunt', 'cun7', 'cuntface', 'kunt',
    'wh0re', 'wh0r3', 'whor3', 'h0e', 'h03',
    'slut', 'slu7', '5lut',
    'p3nis', 'p3n1s', 'pen1s',
    'v4gina', 'vag1na', 'fucker', 'clanker',
    'p0rn', 'p0rno', 'pr0n',
    'r4p3', 'r4pist', 'rap3',
    'm0therfucker', 'm0th3rfuck3r', 'muthafucka',
    'c0ck', 'c0k', 'cock5ucker', 'c0cksucker',
    'pussy', 'pu55y', 'puss1',
    't1ts', 't1tt1es', 'titt13s',
    'b00bs', 'b00b5', 'bo0bs',
    'dumb4ss', 'dumbazz', 'dumazz',
    'j3rk', 'j3rkface',
    'stfu', 'stf0', 'stf00',
    'kys', 'k1ll yourself', 'k1ll urself',
    'retard', 'r3tard', 'ret4rd', 'r3t4rd',
    'autist', '4utist', 'aut1st',
    'g4y', 'ghey', 'gayy', 'g4yy',
    'h0m0', 'hom0', 'homo5exual',
    'tr4nny', 'tranny', 'tr4nnie',
    'f4t', 'phatty', 'f4tty',
    'ug1y', 'ugl3', 'uglee',
    'stup1d', 'stup1t', 'stoopid',
    'id10t', '1d1ot', '1di0t',
    'm0r0n', 'mor0n', 'm0ron',
    'l4me', 'l4m3', 'lamee',
    'w3ird0', 'we1rdo', 'weird0',
    'fre4k', 'phreak', 'phr3ak',
    'cr4p', 'kr4p', 'crapz',
    'h3ll', 'he11', 'he1l',
    'd4mn', 'd4m', 'dam',
    'b4stard', 'bast4rd', 'b4st4rd',
    'pr1ck', 'pr1k', 'prickk',
    'd0uche', 'douchee', 'd0uch3',
    'scumb4g', 'scumb4gg',
    'a55', 'ahole', 'a55hole',
    'biatch', 'beyotch', 'biotch',
    's0b', 'essobee', 's0n of a b1tch',
    'w4nker', 'w4nk3r', 'wanka',
    'b0llocks', 'bollox', 'b0ll0cks',
    'tw4t', 'tw4tt', 'twot',
    'p1ss', 'p1s5', 'pissed',
    'shite', 'sh1te', 'shyte',
    'f00k', 'fook', 'f00kin',
    'cnt', 'c*nt', 'c**t',
    'fgt', 'f*g', 'f**got',
    'btch', 'b*tch', 'b**ch',
    'sht', 'sh*t', 'sh**',
    'dck', 'd*ck', 'd**k',
    'pssy', 'p*ssy', 'p**sy',
    'assh0le', 'a$$hole', 'a**hole',
    'you suck', 'u suck', 'u sux', 'you sux',
    'f u', 'f off', 'f right off', 'eff you', 'eff u',
    'go die', 'go k1ll yourself', 'go kys',
    'piece of sh1t', 'piece of crap', 'pos',
    'suck my', 'suk my', 'suck it',
    'eat sh1t', 'eat dirt', 'eat a d1ck',
    'shut up', 'shut the f up', 'stfu n00b',
    'what the h3ll', 'wtf', 'what the f',
    'mother f', 'mutha f', 'motha f',
    'son of a', 'sonova', 'son of',
    'n i g g e r', 'n i g g a', 'f a g g o t', 'b i t c h',
    'nígger', 'nìgger', 'nìgga',
    'bítch', 'bìtch',
    'fúck', 'fùck',
    'shít', 'shìt',
    'áss', 'àss',
    'díck', 'dìck',
    'n||igger', 'n|igger', 'ni|gger', 'nig|ger', 'nigg|er', 'nigge|r',
    'f||uck', 'f|uck', 'fu|ck', 'fuc|k',
    'sh||it', 's|hit', 'sh|it', 'shi|t',
    'n1993r', 'n1994', 'n199a', 'n19ga',
    'f4gg', 'f4g5', 'f4gs',
    'b1tche5', 'b1tch35',
    '5h1thead', '5h1tface',
    'fuck3r5', 'fuck3d up',
    'n!993r', 'n!993я', 'n!99a',
    'f@990t', 'f@9', 'f@993t',
    'b!+ch', 'b!7ch', 'b17ch',
    '5h!+', '5h!7', 'sh!7',
    'fuc|<', 'f|_|ck', 'ph|_|ck',
    'd!<|<', 'd!k', 'd!ck',
    '4$$', '4$5', 'a$$',
    'p|_|$$y', 'pu$$y',
    'c|_|n7', 'kun7',
    'fucktard', 'fuckwad', 'fuckwit', 'fucknut',
    'shitbag', 'shitstain', 'shitshow',
    'assclown', 'assface', 'assmunch',
    'dickwad', 'dickweed', 'dickface',
    'cuntbag', 'cuntface', 'cuntwaffle',
    'bitchass', 'bitchface', 'bitchtits',
    'douchenozzle', 'douchewaffle', 'douchecanoe',
    'n1993r', 'n1663r', 'n166a', 'n1664',
    'f4660t', 'f4663r', 'f4660t5',
    'b17ch', 'b1tch', 'b17ch3z',
    '5h17', '5h1t', '5h1734d',
    'fu(k', 'phu(k', 'fu<k',
    'd1(k', 'd1<k', 'd1(kh34d',
    '4ss', '455', '4r53',
    'pu55y', 'puss13', 'pu551',
    'reggin', 'tihs', 'kcuf', 'tihs', 'ssa', 'kcid', 'tnuc',
    'fuk', 'fukk', 'fucc', 'phucc',
    'shyt', 'shite', 'shyte', 'shythead',
    'bich', 'bicht', 'bych', 'bytch',
    'azz', 'azzhole', 'azzhat',
    'dik', 'dikk', 'dikhead',
    'pusy', 'pussi', 'pussee',
    'feg', 'fegg', 'feggot',
    'retrd', 'retrad', 'ritard',
    'hommo', 'homoo', 'h0m0',
    'whorre', 'whorree', 'horee',
    'slt', 'slutt', 'sluty',
    'f*ck', 'f**k', 'f***', 'f*cker',
    'sh*t', 'sh**', 'sh*tty',
    'b*tch', 'b**ch', 'b***h',
    'a**', 'a**hole', 'a**hat',
    'd*ck', 'd**k', 'd*ckhead',
    'p*ssy', 'p***y', 'pu**y',
    'c*nt', 'c**t', 'c*ntface',
    'n*gger', 'n***er', 'n***a',
    'f*g', 'f**', 'f***ot',
    'f.u.c.k', 'f u c k', 'f-u-c-k', 'f_u_c_k',
    's.h.i.t', 's h i t', 's-h-i-t', 's_h_i_t',
    'b.i.t.c.h', 'b i t c h', 'b-i-t-c-h', 'b_i_t_c_h',
    'a.s.s', 'a s s', 'a-s-s', 'a_s_s',
    'd.i.c.k', 'd i c k', 'd-i-c-k', 'd_i_c_k',
    'c.u.n.t', 'c u n t', 'c-u-n-t', 'c_u_n_t',
    'n.i.g.g.e.r', 'n i g g e r', 'n-i-g-g-e-r', 'n_i_g_g_e_r',
    'xnnigger', 'xxnigger', 'niggerx', 'niggerxx',
    'ifuck', 'fuckit', 'fuckoff', 'fuckyou',
    'shithead', 'shitface', 'shitlord',
    'asshat', 'assclown', 'asswipe',
    'effing', 'effin', 'friggin', 'frickin', 'frackin',
    'dang', 'darn', 'heck', 'shoot',
    'wiseass', 'jerkface', 'deadbeat', 'lowlife', 'cheapskate', 'tightwad', 'freeloader', 
    'backstabber', 'scum', 'arsehole', 'asshat', 'asswipe', 'ballbuster', 'barf', 'beefhead', 
    'birdbrain', 'bozo', 'brat', 'bum', 'butt', 'butthead', 'buttkisser', 'chump', 'creep', 
    'creepo', 'crud', 'crumb', 'dork', 'doofus', 'dufus', 'dingbat', 'dingus', 'dirtball', 
    'dodo', 'donkey', 'dope', 'drip', 'dunce', 'fathead', 'flake', 'fool', 'foolface', 
    'freakshow', 'garbage brain', 'gasbag', 'goof', 'goofball', 'goon', 'grouch', 'halfwit', 
    'hardhead', 'has-been', 'hater', 'hillbilly', 'hog', 'hooligan', 'hothead', 'idiotface', 
    'ignoramus', 'imbecile', 'jackwagon', 'joker', 'klutz', 'lamebrain', 'louse', 'lunatic', 
    'meatball', 'misfit', 'moocher', 'mouth-breather', 'numbskull', 'oddball', 'oaf', 'pain', 
    'peabrain', 'pest', 'pig', 'pinhead', 'poor excuse', 'rat', 'reject', 'rotten', 'savage', 
    'scatterbrain', 'screwball', 'scuzz', 'selfish jerk', 'simpleton', 'skunk', 'slob', 'slug', 
    'snake', 'snob', 'snoop', 'spineless', 'spoiled brat', 'square', 'stink', 'stiff', 'sucker', 
    'swine', 'twerp', 'twit', 'weasel', 'whiner', 'windbag', 'wiseguy', 'zero', 'zombie', 
    'numbwit', 'flunky', 'yes-man', 'copycat', 'trashbag', 'low-class', 'scoundrel', 'villain', 
    'troublemaker', 'miscreant', 'knucklehead', 'bonebrain', 'chucklehead', 'dipstick', 
    'dumbbell', 'featherbrain', 'goofus', 'nincompoop', 'pillock', 'berk', 'muppet', 'plonker', 
    'prat', 'sod', 'gitface', 'numpty', 'daftie', 'eejit', 'gobshite', 'gormless', 'tosspot', 
    'wazzock', 'smp'
];

// Explicitly allowed bad words (won't trigger filter)
const ALLOWED_BAD_WORDS = ['hell'];

const DISCORD_INVITE_PATTERNS = [
    /discord\.gg\/\S+/gi,
    /discord\.com\/invite\/\S+/gi,
    /discordapp\.com\/invite\/\S+/gi,
    /dsc\.gg\/\S+/gi,
    /discord\.me\/\S+/gi
];

let activityData = new Map();
let lastMessageMap = new Map();
let warningCount = new Map();
let inactiveNotified = new Map();
let muteTimers = new Map(); // Store mute timers for role-based mutes

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildModeration
    ]
});

function isExemptRole(member) {
    const exemptRoles = ['Manager', 'Senior Manager', 'Co Owner', 'Owner'];
    return member.roles.cache.some(role => exemptRoles.includes(role.name));
}

function isHelperRole(member) {
    return member.roles.cache.some(role => 
        role.name === HELPER_ROLE || role.name === SR_HELPER_ROLE
    );
}

// Check if a word is allowed despite being in the bad words list
function isAllowedWord(word) {
    return ALLOWED_BAD_WORDS.includes(word.toLowerCase());
}

// Check if a message contains a word that's a substring of an allowed word
function isAllowedSubstring(message, word) {
    const lowerMsg = message.toLowerCase();
    if (word === 'hell') {
        const hellPattern = /\bhell\b/i;
        if (hellPattern.test(message)) {
            return false;
        }
        return true;
    }
    return false;
}

function containsBadWord(message) {
    const words = message.toLowerCase().split(/\s+/);
    
    for (const word of words) {
        const cleanWord = word.replace(/[^\w]/g, '');
        
        for (const badWord of BAD_WORDS) {
            if (cleanWord === badWord.toLowerCase()) {
                if (isAllowedWord(badWord)) {
                    return null;
                }
                return badWord;
            }
        }
    }
    
    for (const badWord of BAD_WORDS) {
        if (badWord.includes(' ')) {
            const pattern = new RegExp(`\\b${badWord.replace(/ /g, '\\s+')}\\b`, 'i');
            if (pattern.test(message.toLowerCase())) {
                if (isAllowedWord(badWord)) {
                    return null;
                }
                return badWord;
            }
        }
    }
    
    return null;
}

function containsInviteLink(message) {
    for (const pattern of DISCORD_INVITE_PATTERNS) {
        if (pattern.test(message)) {
            return true;
        }
    }
    return false;
}

function containsAtEveryone(message) {
    return message.includes('@everyone') || message.includes('@here');
}

// Staff Audit Log Function
async function sendStaffLog(guild, embed) {
    try {
        const logChannel = guild.channels.cache.find(c => c.name === '₊🛡️╺╸staff-logs');
        if (logChannel && logChannel.isTextBased()) {
            await logChannel.send({ embeds: [embed] });
        }
    } catch (error) {
        console.error('Failed to send staff log:', error);
    }
}

async function getOrCreateMutedRole(guild) {
    let mutedRole = guild.roles.cache.find(role => role.name === MUTED_ROLE_NAME);
    
    if (!mutedRole) {
        try {
            mutedRole = await guild.roles.create({
                name: MUTED_ROLE_NAME,
                color: '#818386',
                permissions: [],
                reason: 'Role created for muting users'
            });
            
            // Set up channel permissions for the muted role
            guild.channels.cache.forEach(async (channel) => {
                await channel.permissionOverwrites.create(mutedRole, {
                    SendMessages: false,
                    AddReactions: false,
                    Speak: false,
                    SendMessagesInThreads: false,
                    CreatePublicThreads: false,
                    CreatePrivateThreads: false
                });
            });
            
            console.log(`Created Muted role in ${guild.name}`);
        } catch (error) {
            console.error('Failed to create muted role:', error);
            return null;
        }
    }
    
    return mutedRole;
}

async function muteUser(member, durationMinutes, reason) {
    try {
        // First try Discord's built-in timeout (preferred method)
        if (member.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers) && member.moderatable) {
            try {
                const timeoutDuration = durationMinutes * 60 * 1000;
                await member.timeout(timeoutDuration, reason);
                console.log(`✅ Timed out ${member.user.username} for ${durationMinutes} minutes using Discord timeout`);
                return { success: true, method: 'timeout' };
            } catch (timeoutError) {
                console.log(`Timeout failed for ${member.user.username}, falling back to role mute:`, timeoutError.message);
            }
        }
        
        // Fallback to role-based mute
        const mutedRole = await getOrCreateMutedRole(member.guild);
        if (!mutedRole) {
            console.error('No muted role available');
            return { success: false, method: 'none' };
        }
        
        // Check if bot can manage roles
        if (!member.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
            console.error('Bot lacks ManageRoles permission');
            return { success: false, method: 'none' };
        }
        
        // Check if bot can manage this member's roles
        if (!member.manageable) {
            console.error(`Cannot manage roles for ${member.user.username}`);
            return { success: false, method: 'none' };
        }
        
        // Add muted role
        await member.roles.add(mutedRole, reason);
        console.log(`✅ Muted ${member.user.username} for ${durationMinutes} minutes using role mute`);
        
        // Clear existing timer if any
        const existingTimer = muteTimers.get(member.id);
        if (existingTimer) {
            clearTimeout(existingTimer);
        }
        
        // Set timer to remove mute
        const timer = setTimeout(async () => {
            try {
                if (member.roles.cache.has(mutedRole.id)) {
                    await member.roles.remove(mutedRole, 'Mute duration expired');
                    console.log(`🔓 Unmuted ${member.user.username} (mute expired)`);
                }
                muteTimers.delete(member.id);
            } catch (error) {
                console.error(`Failed to unmute ${member.user.username}:`, error);
            }
        }, durationMinutes * 60 * 1000);
        
        muteTimers.set(member.id, timer);
        
        return { success: true, method: 'role' };
        
    } catch (error) {
        console.error(`Failed to mute ${member.user.username}:`, error);
        return { success: false, method: 'none' };
    }
}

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
        const isOnline = presence.status === 'online';
        const isIdle = presence.status === 'idle';
        const isDnd = presence.status === 'dnd';
        
        const hasVoiceActivity = presence.clientStatus && Object.keys(presence.clientStatus).length > 0;
        const hasCustomStatus = presence.activities.some(a => a.type === 4);
        const isPlaying = presence.activities.some(a => a.type === 0);
        const isStreaming = presence.activities.some(a => a.type === 1);
        const isListening = presence.activities.some(a => a.type === 2);
        
        if (isOnline || isIdle || isDnd) {
            status = 'Active';
            lastActive = now;
            
            if (isPlaying) status = '🎮 Gaming';
            if (isStreaming) status = '📺 Streaming';
            if (isListening) status = '🎵 Listening';
            if (hasCustomStatus) status = '💬 Custom Status';
            if (hasVoiceActivity) status = '🎤 In Voice';
            if (isDnd) status = '🔴 Do Not Disturb';
            if (isIdle) status = '🌙 Idle';
        } else {
            status = '⚫ Offline';
        }
    }
    
    let lastActiveHours = 'N/A';
    if (lastActive) {
        const hoursSince = Math.floor((now - lastActive) / 3600000);
        const minutesSince = Math.floor((now - lastActive) / 60000);
        
        if (minutesSince < 1) {
            lastActiveHours = 'Just now';
        } else if (minutesSince < 60) {
            lastActiveHours = `${minutesSince}m ago`;
        } else if (hoursSince < 24) {
            lastActiveHours = `${hoursSince}h ago`;
        } else {
            const daysSince = Math.floor(hoursSince / 24);
            lastActiveHours = `${daysSince}d ago`;
        }
    }
    
    let lastMsgHours = 'No messages';
    if (lastMsg) {
        const msgMinutesSince = Math.floor((now - lastMsg) / 60000);
        const msgHoursSince = Math.floor((now - lastMsg) / 3600000);
        
        if (msgMinutesSince < 1) {
            lastMsgHours = 'Just now';
        } else if (msgMinutesSince < 60) {
            lastMsgHours = `${msgMinutesSince}m ago`;
        } else if (msgHoursSince < 24) {
            lastMsgHours = `${msgHoursSince}h ago`;
        } else {
            const msgDaysSince = Math.floor(msgHoursSince / 24);
            lastMsgHours = `${msgDaysSince}d ago`;
        }
    }
    
    activityData.set(user.id, {
        username: user.username,
        lastActive: lastActive,
        lastMessage: lastMsg,
        status: status,
        lastActiveHours: lastActiveHours,
        lastMsgHours: lastMsgHours,
        userId: user.id,
        messageCount: messageCount,
        lastMessageContent: lastMessageContent,
        lastMessageChannel: lastMessageChannel
    });
}

// ==================== STAFF AUDIT LOGS ====================

// Timeout/Mute Log
client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    // Check for timeout/mute
    const oldTimeout = oldMember.communicationDisabledUntil;
    const newTimeout = newMember.communicationDisabledUntil;
    
    if (oldTimeout !== newTimeout) {
        // Fetch audit log to see who did it
        try {
            const auditLogs = await guild.fetchAuditLogs({
                type: AuditLogEvent.MemberUpdate,
                limit: 1
            });
            
            const logEntry = auditLogs.entries.first();
            if (!logEntry) return;
            
            const executor = logEntry.executor;
            const target = logEntry.target;
            
            if (target.id !== newMember.id) return;
            
            let action = '';
            let color = 0x5865F2;
            
            if (newTimeout && !oldTimeout) {
                action = '🔇 Muted (Timeout)';
                color = 0xFEE75C;
            } else if (!newTimeout && oldTimeout) {
                action = '🔊 Unmuted (Timeout Removed)';
                color = 0x57F287;
            }
            
            if (action) {
                const embed = new EmbedBuilder()
                    .setColor(color)
                    .setTitle(action)
                    .addFields(
                        { name: 'Staff Member', value: `${executor.tag} (${executor.id})`, inline: true },
                        { name: 'Target User', value: `${target.tag} (${target.id})`, inline: true }
                    )
                    .setTimestamp();
                
                if (newTimeout) {
                    embed.addFields({ name: 'Expires', value: `<t:${Math.floor(newTimeout.getTime() / 1000)}:R>`, inline: false });
                }
                
                if (logEntry.reason) {
                    embed.addFields({ name: 'Reason', value: logEntry.reason, inline: false });
                }
                
                await sendStaffLog(guild, embed);
            }
        } catch (error) {
            console.error('Error fetching timeout audit log:', error);
        }
    }
});

// Kick and Ban Logs
client.on('guildMemberRemove', async (member) => {
    const guild = member.guild;
    if (guild.id !== GUILD_ID) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const auditLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.MemberKick,
            limit: 1
        });
        
        const kickLog = auditLogs.entries.first();
        
        if (kickLog && kickLog.target.id === member.id) {
            // It was a kick
            const embed = new EmbedBuilder()
                .setColor(0xFFA500)
                .setTitle('👢 Member Kicked')
                .addFields(
                    { name: 'Staff Member', value: `${kickLog.executor.tag} (${kickLog.executor.id})`, inline: true },
                    { name: 'Target User', value: `${member.user.tag} (${member.user.id})`, inline: true }
                )
                .setTimestamp();
            
            if (kickLog.reason) {
                embed.addFields({ name: 'Reason', value: kickLog.reason, inline: false });
            }
            
            await sendStaffLog(guild, embed);
            return;
        }
        
        // Check for ban
        const banLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.MemberBanAdd,
            limit: 1
        });
        
        const banLog = banLogs.entries.first();
        
        if (banLog && banLog.target.id === member.id) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('🔨 Member Banned')
                .addFields(
                    { name: 'Staff Member', value: `${banLog.executor.tag} (${banLog.executor.id})`, inline: true },
                    { name: 'Target User', value: `${member.user.tag} (${member.user.id})`, inline: true }
                )
                .setTimestamp();
            
            if (banLog.reason) {
                embed.addFields({ name: 'Reason', value: banLog.reason, inline: false });
            }
            
            await sendStaffLog(guild, embed);
        }
    } catch (error) {
        console.error('Error fetching kick/ban audit log:', error);
    }
});

// Unban Log
client.on('guildBanRemove', async (ban) => {
    const guild = ban.guild;
    if (guild.id !== GUILD_ID) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const auditLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.MemberBanRemove,
            limit: 1
        });
        
        const logEntry = auditLogs.entries.first();
        if (!logEntry) return;
        
        const embed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('🔓 Member Unbanned')
            .addFields(
                { name: 'Staff Member', value: `${logEntry.executor.tag} (${logEntry.executor.id})`, inline: true },
                { name: 'Target User', value: `${ban.user.tag} (${ban.user.id})`, inline: true }
            )
            .setTimestamp();
        
        if (logEntry.reason) {
            embed.addFields({ name: 'Reason', value: logEntry.reason, inline: false });
        }
        
        await sendStaffLog(guild, embed);
    } catch (error) {
        console.error('Error fetching unban audit log:', error);
    }
});

// Role Add/Remove Logs
client.on('guildMemberUpdate', async (oldMember, newMember) => {
    const guild = newMember.guild;
    if (guild.id !== GUILD_ID) return;
    
    const oldRoles = oldMember.roles.cache;
    const newRoles = newMember.roles.cache;
    
    // Role added
    if (newRoles.size > oldRoles.size) {
        const addedRole = newRoles.find(role => !oldRoles.has(role.id));
        if (addedRole) {
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const auditLogs = await guild.fetchAuditLogs({
                    type: AuditLogEvent.MemberRoleUpdate,
                    limit: 1
                });
                
                const logEntry = auditLogs.entries.first();
                if (!logEntry) return;
                
                const embed = new EmbedBuilder()
                    .setColor(0x00FF00)
                    .setTitle('📥 Role Added')
                    .addFields(
                        { name: 'Staff Member', value: `${logEntry.executor.tag} (${logEntry.executor.id})`, inline: true },
                        { name: 'Target User', value: `${newMember.user.tag} (${newMember.user.id})`, inline: true },
                        { name: 'Role', value: `${addedRole.name} (${addedRole.id})`, inline: true }
                    )
                    .setTimestamp();
                
                await sendStaffLog(guild, embed);
            } catch (error) {
                console.error('Error fetching role add audit log:', error);
            }
        }
    }
    
    // Role removed
    if (oldRoles.size > newRoles.size) {
        const removedRole = oldRoles.find(role => !newRoles.has(role.id));
        if (removedRole) {
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const auditLogs = await guild.fetchAuditLogs({
                    type: AuditLogEvent.MemberRoleUpdate,
                    limit: 1
                });
                
                const logEntry = auditLogs.entries.first();
                if (!logEntry) return;
                
                const embed = new EmbedBuilder()
                    .setColor(0xFF0000)
                    .setTitle('📤 Role Removed')
                    .addFields(
                        { name: 'Staff Member', value: `${logEntry.executor.tag} (${logEntry.executor.id})`, inline: true },
                        { name: 'Target User', value: `${newMember.user.tag} (${newMember.user.id})`, inline: true },
                        { name: 'Role', value: `${removedRole.name} (${removedRole.id})`, inline: true }
                    )
                    .setTimestamp();
                
                await sendStaffLog(guild, embed);
            } catch (error) {
                console.error('Error fetching role remove audit log:', error);
            }
        }
    }
});

// Role Create Log
client.on('roleCreate', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const auditLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.RoleCreate,
            limit: 1
        });
        
        const logEntry = auditLogs.entries.first();
        if (!logEntry) return;
        
        const embed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('✨ Role Created')
            .addFields(
                { name: 'Staff Member', value: `${logEntry.executor.tag} (${logEntry.executor.id})`, inline: true },
                { name: 'Role', value: `${role.name} (${role.id})`, inline: true },
                { name: 'Color', value: role.hexColor, inline: true },
                { name: 'Permissions', value: role.permissions.toArray().join(', ') || 'None', inline: false }
            )
            .setTimestamp();
        
        await sendStaffLog(guild, embed);
    } catch (error) {
        console.error('Error fetching role create audit log:', error);
    }
});

// Role Delete Log
client.on('roleDelete', async (role) => {
    const guild = role.guild;
    if (guild.id !== GUILD_ID) return;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const auditLogs = await guild.fetchAuditLogs({
            type: AuditLogEvent.RoleDelete,
            limit: 1
        });
        
        const logEntry = auditLogs.entries.first();
        if (!logEntry) return;
        
        const embed = new EmbedBuilder()
            .setColor(0xFF0000)
            .setTitle('🗑️ Role Deleted')
            .addFields(
                { name: 'Staff Member', value: `${logEntry.executor.tag} (${logEntry.executor.id})`, inline: true },
                { name: 'Role Name', value: role.name, inline: true },
                { name: 'Role ID', value: role.id, inline: true }
            )
            .setTimestamp();
        
        await sendStaffLog(guild, embed);
    } catch (error) {
        console.error('Error fetching role delete audit log:', error);
    }
});

// ==================== END OF STAFF AUDIT LOGS ====================

client.on('ready', async () => {
    console.log(`${client.user.tag} is online`);
    
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    
    const activityCommand = new SlashCommandBuilder()
        .setName('activitycheck')
        .setDescription('Check active members in a specific role')
        .addStringOption(option =>
            option.setName('role')
                .setDescription('The role to check')
                .setRequired(true)
                .addChoices(
                    ...ROLES.map(role => ({ name: role, value: role })),
                    { name: 'Helper', value: 'Helper' },
                    { name: 'Sr Helper', value: 'Sr Helper' }
                ));
    
    const msgCommand = new SlashCommandBuilder()
        .setName('msg')
        .setDescription('Send a message to a user in chat')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to message')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('message')
                .setDescription('The message to send')
                .setRequired(true));
    
    try {
        await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { 
            body: [activityCommand.toJSON(), msgCommand.toJSON()] 
        });
        console.log('Slash commands registered');
    } catch (error) {
        console.error(error);
    }
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        await guild.members.fetch();
        console.log(`Fetched ${guild.members.cache.size} members`);
        
        const channels = guild.channels.cache;
        for (const channel of channels.values()) {
            if (channel.isTextBased() && channel.viewable) {
                try {
                    const messages = await channel.messages.fetch({ limit: 100 });
                    messages.forEach(msg => {
                        if (!msg.author.bot) {
                            const existingTimestamp = lastMessageMap.get(msg.author.id);
                            if (!existingTimestamp || msg.createdTimestamp > existingTimestamp) {
                                lastMessageMap.set(msg.author.id, msg.createdTimestamp);
                                
                                const userData = activityData.get(msg.author.id) || {};
                                userData.lastMessageContent = msg.content.substring(0, 100);
                                userData.lastMessageChannel = channel.name;
                                activityData.set(msg.author.id, userData);
                            }
                        }
                    });
                } catch (error) {
                    console.error(`Could not fetch messages from ${channel.name}:`, error.message);
                }
            }
        }
        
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
    
    const isHelper = isHelperRole(member);
    const isExempt = isExemptRole(member);
    
    if (isExempt) return;
    
    let violation = null;
    let violationType = '';
    let foundWord = null;
    
    if (containsAtEveryone(message.content)) {
        violation = '@everyone or @here mention';
        violationType = 'mention';
    } else if (containsInviteLink(message.content)) {
        violation = 'Discord invite link';
        violationType = 'invite';
    } else {
        foundWord = containsBadWord(message.content);
        if (foundWord && !isHelper) {
            violation = `bad word: "${foundWord}"`;
            violationType = 'badword';
        }
    }
    
    if (violation) {
        await message.delete().catch(err => console.error('Failed to delete message:', err.message));
        
        const warns = warningCount.get(message.author.id) || 0;
        const newWarns = warns + 1;
        warningCount.set(message.author.id, newWarns);
        
        let muteMinutes = 0;
        let warningMessage = '';
        
        if (newWarns === 1) {
            muteMinutes = 5;
            warningMessage = `⚠️ **Warning 1/3** - ${message.author}, you used ${violation}. Muted for 5 minutes. Next violation = 10 minutes.`;
        } else if (newWarns === 2) {
            muteMinutes = 10;
            warningMessage = `⚠️ **Warning 2/3** - ${message.author}, you used ${violation} again. Muted for 10 minutes. Next violation = 1 hour.`;
        } else if (newWarns >= 3) {
            muteMinutes = 60;
            warningMessage = `🚫 **Final Warning** - ${message.author}, you have been muted for 1 hour for repeated violations. Contact staff if this was a mistake.`;
        }
        
        // Send warning and delete after 5 seconds
        const warningMsg = await message.channel.send(warningMessage).catch(err => console.error('Failed to send warning:', err));
        if (warningMsg) {
            setTimeout(() => {
                warningMsg.delete().catch(() => {});
            }, 5000);
        }
        
        const muteResult = await muteUser(member, muteMinutes, `Auto-mod: ${violation} (Warning ${newWarns}/3)`);
        
        if (!muteResult.success) {
            const errorMsg = await message.channel.send(`⚠️ Failed to mute ${message.author}. Please check bot permissions.`);
            if (errorMsg) {
                setTimeout(() => {
                    errorMsg.delete().catch(() => {});
                }, 5000);
            }
        }
        
        const logChannel = guild.channels.cache.find(c => c.name === '₊⚕️╺╸staff-chat');
        if (logChannel && logChannel.isTextBased()) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('Auto-Mod Action')
                .addFields(
                    { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
                    { name: 'Violation', value: violation, inline: true },
                    { name: 'Warning', value: `${newWarns}/3`, inline: true },
                    { name: 'Mute Duration', value: muteResult.success ? `${muteMinutes} minutes (${muteResult.method})` : '❌ Failed', inline: true },
                    { name: 'Channel', value: `${message.channel.name}`, inline: true },
                    { name: 'Message Content', value: message.content.substring(0, 500) || '[No content]', inline: false }
                )
                .setTimestamp();
            
            await logChannel.send({ embeds: [embed] });
        }
        
        console.log(`[AUTO-MOD] ${message.author.tag} - ${violation} - Warning ${newWarns}/3 - Mute ${muteResult.success ? muteMinutes + 'm (' + muteResult.method + ')' : 'FAILED'}`);
    }
});

client.on('presenceUpdate', (oldPresence, newPresence) => {
    if (newPresence && newPresence.user && !newPresence.user.bot) {
        const lastMsg = lastMessageMap.get(newPresence.user.id) || null;
        updateUserActivity(newPresence.user, newPresence, lastMsg);
    }
});

client.on('userUpdate', (oldUser, newUser) => {
    if (newUser.bot) return;
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (guild) {
        const presence = guild.presences.cache.get(newUser.id);
        const lastMsg = lastMessageMap.get(newUser.id) || null;
        updateUserActivity(newUser, presence, lastMsg);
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
    
    const staffRoles = ['Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin', 'Jr Developer', 'Developer', 'Sr Developer', 'Co Manager', 'Manager', 'Senior Manager', 'Co Owner', 'Owner', 'Helper', 'Sr Helper'];
    
    for (const member of guild.members.cache.values()) {
        if (member.user.bot) continue;
        
        const hasStaffRole = member.roles.cache.some(role => staffRoles.includes(role.name));
        if (!hasStaffRole) continue;
        if (isExemptRole(member)) continue;
        
        const lastMsg = lastMessageMap.get(member.id);
        if (!lastMsg) continue;
        
        const daysInactive = (Date.now() - lastMsg) / (1000 * 60 * 60 * 24);
        
        if (daysInactive >= 7 && !inactiveNotified.get(member.id)) {
            try {
                await member.send(`📬 **Activity Reminder**\n\nHey ${member.user.username}, you haven't been active in the server for ${Math.floor(daysInactive)} days.\n\nEverything okay? We miss seeing you around! If you need a break or something's wrong, just let the team know.\n\n- Server Staff`);
                
                inactiveNotified.set(member.id, true);
                console.log(`[INACTIVE] Notified ${member.user.username} (${Math.floor(daysInactive)} days inactive)`);
                
                const logChannel = guild.channels.cache.find(c => c.name === '₊⚕️╺╸staff-chat');
                if (logChannel && logChannel.isTextBased()) {
                    await logChannel.send(`📬 Notified **${member.user.tag}** about inactivity (${Math.floor(daysInactive)} days)`);
                }
            } catch (error) {
                console.log(`Could not DM ${member.user.username}: ${error.code}`);
            }
        }
        
        if (daysInactive >= 14 && inactiveNotified.get(member.id) === true) {
            const logChannel = guild.channels.cache.find(c => c.name === '₊⚕️╺╸staff-chat');
            if (logChannel && logChannel.isTextBased()) {
                await logChannel.send(`⚠️ **${member.user.tag}** has been inactive for ${Math.floor(daysInactive)} days and was already notified once. Consider checking in with them.`);
            }
            inactiveNotified.set(member.id, 'escalated');
        }
    }
}, 24 * 60 * 60 * 1000);

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;
    
    if (interaction.commandName === 'activitycheck') {
        await interaction.deferReply();
        
        const roleName = interaction.options.getString('role');
        const guild = interaction.guild;
        
        const targetRole = guild.roles.cache.find(role => role.name === roleName);
        if (!targetRole) {
            return interaction.editReply(`Role "${roleName}" not found.`);
        }
        
        const membersWithRole = targetRole.members.map(member => member).filter(m => !m.user.bot);
        
        if (membersWithRole.length === 0) {
            return interaction.editReply(`No members found with the ${roleName} role.`);
        }
        
        const onlineMembers = [];
        const idleMembers = [];
        const offlineMembers = [];
        
        for (const member of membersWithRole) {
            const presence = guild.presences.cache.get(member.id);
            const userData = activityData.get(member.id);
            
            if (!userData) {
                const lastMsg = lastMessageMap.get(member.id) || null;
                updateUserActivity(member.user, presence, lastMsg);
            }
            
            const currentData = activityData.get(member.id) || { 
                status: 'Unknown', 
                lastActiveHours: 'Unknown', 
                lastMsgHours: 'Unknown',
                lastActive: Date.now(),
                messageCount: 0,
                lastMessageContent: null,
                lastMessageChannel: null
            };
            
            let statusIcon = '⚫';
            let category = 'offline';
            
            if (presence) {
                if (presence.status === 'online') {
                    statusIcon = '🟢';
                    category = 'online';
                } else if (presence.status === 'idle') {
                    statusIcon = '🌙';
                    category = 'idle';
                } else if (presence.status === 'dnd') {
                    statusIcon = '🔴';
                    category = 'online';
                } else if (presence.status === 'offline') {
                    statusIcon = '⚫';
                    category = 'offline';
                }
            }
            
            let activityText = currentData.status;
            if (activityText === 'Active') activityText = '🟢 Online';
            
            const isHelper = isHelperRole(member);
            let helperBadge = '';
            if (isHelper) {
                const hasSrHelper = member.roles.cache.some(role => role.name === SR_HELPER_ROLE);
                helperBadge = hasSrHelper ? ' 🆘⭐' : ' 🆘';
            }
            
            const memberInfo = {
                name: member.user.username + helperBadge,
                status: `${statusIcon} ${activityText}`,
                lastSeen: currentData.lastActiveHours,
                lastMessage: currentData.lastMsgHours,
                category: category,
                id: member.id,
                messageCount: currentData.messageCount || 0,
                lastMessageContent: currentData.lastMessageContent,
                lastMessageChannel: currentData.lastMessageChannel
            };
            
            if (category === 'online') {
                onlineMembers.push(memberInfo);
            } else if (category === 'idle') {
                idleMembers.push(memberInfo);
            } else {
                offlineMembers.push(memberInfo);
            }
        }
        
        onlineMembers.sort((a, b) => b.messageCount - a.messageCount);
        idleMembers.sort((a, b) => b.messageCount - a.messageCount);
        offlineMembers.sort((a, b) => b.messageCount - a.messageCount);
        
        const embed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle(`📊 Activity Check: ${roleName}`)
            .setDescription(`${membersWithRole.length} total members with this role${roleName === HELPER_ROLE || roleName === SR_HELPER_ROLE ? (roleName === SR_HELPER_ROLE ? ' 🆘⭐' : ' 🆘') : ''}`)
            .setTimestamp()
            .setFooter({ text: `Requested by ${interaction.user.username}` });
        
        let onlineList = '';
        if (onlineMembers.length > 0) {
            onlineList = onlineMembers.slice(0, 20).map(m => {
                let details = `**${m.name}** - ${m.status}`;
                if (m.lastMessageContent) {
                    details += `\n└ Last msg in #${m.lastMessageChannel}: "${m.lastMessageContent}"`;
                }
                details += `\n└ Msg count: ${m.messageCount} | Last seen: ${m.lastSeen}`;
                return details;
            }).join('\n\n');
            if (onlineMembers.length > 20) onlineList += `\n*...and ${onlineMembers.length - 20} more*`;
        } else {
            onlineList = 'No online members';
        }
        
        let idleList = '';
        if (idleMembers.length > 0) {
            idleList = idleMembers.slice(0, 10).map(m => {
                let details = `**${m.name}** - ${m.status}`;
                if (m.lastMessageContent) {
                    details += `\n└ Last msg in #${m.lastMessageChannel}: "${m.lastMessageContent}"`;
                }
                details += `\n└ Msg count: ${m.messageCount} | Last seen: ${m.lastSeen}`;
                return details;
            }).join('\n\n');
            if (idleMembers.length > 10) idleList += `\n*...and ${idleMembers.length - 10} more*`;
        } else {
            idleList = 'No idle members';
        }
        
        let offlineList = '';
        if (offlineMembers.length > 0) {
            offlineList = offlineMembers.slice(0, 10).map(m => {
                let details = `**${m.name}** - ${m.status}`;
                details += `\n└ Last message: ${m.lastMessage}`;
                if (m.lastMessageContent) {
                    details += ` in #${m.lastMessageChannel}: "${m.lastMessageContent}"`;
                }
                details += `\n└ Total messages: ${m.messageCount}`;
                return details;
            }).join('\n\n');
            if (offlineMembers.length > 10) offlineList += `\n*...and ${offlineMembers.length - 10} more*`;
        } else {
            offlineList = 'No offline members';
        }
        
        embed.addFields(
            { name: `🟢 Online & Active (${onlineMembers.length})`, value: onlineList, inline: false },
            { name: `🌙 Idle/Away (${idleMembers.length})`, value: idleList, inline: false },
            { name: `⚫ Offline (${offlineMembers.length})`, value: offlineList, inline: false }
        );
        
        if (roleName === HELPER_ROLE || roleName === SR_HELPER_ROLE) {
            embed.addFields({
                name: '🆘 Helper Information',
                value: roleName === 'Sr Helper' 
                    ? '⭐ **Senior Helpers** are experienced helpers who assist with moderation and can help train new helpers. They are exempt from the bad word filter.'
                    : 'Helpers assist with moderation but are exempt from the bad word filter. They can help answer questions and maintain order.',
                inline: false
            });
        }
        
        await interaction.editReply({ embeds: [embed] });
    }
    
    if (interaction.commandName === 'msg') {
        const targetUser = interaction.options.getUser('user');
        const messageContent = interaction.options.getString('message');
        const sender = interaction.user;
        
        if (targetUser.bot) {
            return interaction.reply({ content: 'You cannot message a bot.', ephemeral: true });
        }
        
        if (targetUser.id === client.user.id) {
            return interaction.reply({ content: 'You cannot message me with this command.', ephemeral: true });
        }
        
        const channel = interaction.channel;
        
        await channel.send({
            content: `📨 **${sender.username}** -> **${targetUser.username}**: ${messageContent}`
        });
        
        await interaction.reply({
            content: `✅ Message sent to **${targetUser.username}** in this chat.`,
            ephemeral: true
        });
        
        console.log(`[MSG] ${sender.username} -> ${targetUser.username} in #${channel.name}: ${messageContent}`);
    }
});

client.login(TOKEN);
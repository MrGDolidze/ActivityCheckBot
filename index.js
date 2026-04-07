const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;

const ROLES = [
    'Trainee', 'Mod', 'Sr Mod', 'Admin', 'Sr Admin',
    'Jr Developer', 'Developer', 'Sr Developer',
    'Co Manager', 'Manager', 'Senior Manager',
    'Co Owner', 'Owner'
];

let activityData = new Map();
let lastMessageMap = new Map();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ]
});

function updateUserActivity(user, presence, lastMessageTime = null) {
    const now = Date.now();
    let status = 'Inactive';
    let lastActive = activityData.get(user.id)?.lastActive || now;
    let lastMsg = activityData.get(user.id)?.lastMessage || null;
    
    if (lastMessageTime) {
        lastMsg = lastMessageTime;
        if (lastMsg > lastActive) lastActive = lastMsg;
    }
    
    if (presence) {
        const isOnline = presence.status === 'online';
        const isIdle = presence.status === 'idle';
        const isDnd = presence.status === 'dnd';
        const isOffline = presence.status === 'offline';
        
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
        } else if (isOffline) {
            status = '⚫ Offline';
        }
    }
    
    let lastActiveHours = 'N/A';
    if (lastActive) {
        const hoursSince = Math.floor((now - lastActive) / 3600000);
        lastActiveHours = `${hoursSince}h ago`;
        if (hoursSince < 1) lastActiveHours = 'Just now';
        if (hoursSince === 0) lastActiveHours = 'Less than 1h ago';
    }
    
    let lastMsgHours = 'No messages';
    if (lastMsg) {
        const msgHoursSince = Math.floor((now - lastMsg) / 3600000);
        lastMsgHours = `${msgHoursSince}h ago`;
        if (msgHoursSince < 1) lastMsgHours = 'Just now';
    }
    
    activityData.set(user.id, {
        username: user.username,
        lastActive: lastActive,
        lastMessage: lastMsg,
        status: status,
        lastActiveHours: lastActiveHours,
        lastMsgHours: lastMsgHours,
        userId: user.id
    });
}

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
                    ...ROLES.map(role => ({ name: role, value: role }))
                ));
    
    const msgCommand = new SlashCommandBuilder()
        .setName('msg')
        .setDescription('Send a private message to a user')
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
                        if (!lastMessageMap.has(msg.author.id) || msg.createdTimestamp > lastMessageMap.get(msg.author.id)) {
                            lastMessageMap.set(msg.author.id, msg.createdTimestamp);
                        }
                    });
                } catch (error) {}
            }
        }
        
        guild.members.cache.forEach(member => {
            const lastMsg = lastMessageMap.get(member.id) || null;
            const presence = guild.presences.cache.get(member.id);
            updateUserActivity(member.user, presence, lastMsg);
        });
        
        console.log('Initial activity data loaded');
    }
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) return;
    
    lastMessageMap.set(message.author.id, message.createdTimestamp);
    
    const member = guild.members.cache.get(message.author.id);
    if (member) {
        const presence = guild.presences.cache.get(message.author.id);
        updateUserActivity(message.author, presence, message.createdTimestamp);
    }
});

client.on('presenceUpdate', (oldPresence, newPresence) => {
    if (newPresence.user) {
        const lastMsg = lastMessageMap.get(newPresence.user.id) || null;
        updateUserActivity(newPresence.user, newPresence, lastMsg);
    }
});

client.on('userUpdate', (oldUser, newUser) => {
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
            const presence = guild.presences.cache.get(member.id);
            const lastMsg = lastMessageMap.get(member.id) || null;
            updateUserActivity(member.user, presence, lastMsg);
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
        if (!targetRole) {
            return interaction.editReply(`Role "${roleName}" not found.`);
        }
        
        const membersWithRole = targetRole.members.map(member => member);
        
        if (membersWithRole.length === 0) {
            return interaction.editReply(`No members found with the ${roleName} role.`);
        }
        
        const onlineMembers = [];
        const offlineMembers = [];
        const idleMembers = [];
        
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
                lastActive: Date.now()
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
            
            const memberInfo = {
                name: member.user.username,
                status: `${statusIcon} ${activityText}`,
                lastSeen: currentData.lastActiveHours,
                lastMessage: currentData.lastMsgHours,
                category: category,
                id: member.id
            };
            
            if (category === 'online') {
                onlineMembers.push(memberInfo);
            } else if (category === 'idle') {
                idleMembers.push(memberInfo);
            } else {
                offlineMembers.push(memberInfo);
            }
        }
        
        const embed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle(`📊 Activity Check: ${roleName}`)
            .setDescription(`${membersWithRole.length} total members with this role`)
            .setTimestamp()
            .setFooter({ text: `Requested by ${interaction.user.username}` });
        
        let onlineList = '';
        if (onlineMembers.length > 0) {
            onlineList = onlineMembers.slice(0, 20).map(m => `**${m.name}** - ${m.status}\n└ Last msg: ${m.lastMessage} | Last seen: ${m.lastSeen}`).join('\n');
            if (onlineMembers.length > 20) onlineList += `\n*...and ${onlineMembers.length - 20} more*`;
        } else {
            onlineList = 'No online members';
        }
        
        let idleList = '';
        if (idleMembers.length > 0) {
            idleList = idleMembers.slice(0, 10).map(m => `**${m.name}** - ${m.status}\n└ Last msg: ${m.lastMessage} | Last seen: ${m.lastSeen}`).join('\n');
            if (idleMembers.length > 10) idleList += `\n*...and ${idleMembers.length - 10} more*`;
        } else {
            idleList = 'No idle members';
        }
        
        let offlineList = '';
        if (offlineMembers.length > 0) {
            offlineList = offlineMembers.slice(0, 10).map(m => `**${m.name}** - ${m.status}\n└ Last message: ${m.lastMessage}`).join('\n');
            if (offlineMembers.length > 10) offlineList += `\n*...and ${offlineMembers.length - 10} more*`;
        } else {
            offlineList = 'No offline members';
        }
        
        embed.addFields(
            { name: `🟢 Online & Active (${onlineMembers.length})`, value: onlineList, inline: false },
            { name: `🌙 Idle/Away (${idleMembers.length})`, value: idleList, inline: false },
            { name: `⚫ Offline (${offlineMembers.length})`, value: offlineList, inline: false }
        );
        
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
        
        try {
            const dmChannel = await targetUser.createDM();
            const sentMessage = await dmChannel.send({
                content: `📨 **Message from ${sender.username}** (${sender.id})\n\n${messageContent}`
            });
            
            await interaction.reply({
                content: `✅ Message sent to **${targetUser.username}**\n📝 Content: "${messageContent}"`,
                ephemeral: true
            });
            
            console.log(`[MSG] ${sender.username} -> ${targetUser.username}: ${messageContent}`);
            
        } catch (error) {
            console.error(error);
            
            if (error.code === 50007) {
                await interaction.reply({
                    content: `❌ Cannot send message to **${targetUser.username}**. They have DMs disabled or are not accepting messages from strangers.`,
                    ephemeral: true
                });
            } else {
                await interaction.reply({
                    content: `❌ Failed to send message. Error: ${error.message}`,
                    ephemeral: true
                });
            }
        }
    }
});

client.login(TOKEN);
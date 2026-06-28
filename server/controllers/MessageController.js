import Message from '../models/MessageSchema.js';

// Get all messages sender and  receiver
const getCurrentParticipantId = (user) =>
   user?.Isorg ? user?.Org : user?.candidate;

const getMessages = async (req, res, next) => {
   try {
      const senderId = getCurrentParticipantId(req.user);
      const { receiverId } = req.query;

      if (!senderId || !receiverId) {
         return res
            .status(400)
            .json({ message: 'Missing chat participant information' });
      }

      const messages = await Message.find({
         $or: [
            { sender: senderId, receiver: receiverId },
            { sender: receiverId, receiver: senderId },
         ],
      })
         .sort({ createdAt: 1 })
         .select('sender receiver message onModel createdAt ');

      return res.status(200).json(messages);
   } catch (err) {
      next(err);
   }
};

const GetChatuser = async (req, res, next) => {
   try {
      const senderId = getCurrentParticipantId(req.user);

      if (!senderId) {
         return res
            .status(400)
            .json({ message: 'Missing chat participant information' });
      }

      const [receivers, senders] = await Promise.all([
         Message.distinct('receiver', { sender: senderId }),
         Message.distinct('sender', { receiver: senderId }),
      ]);
      const chatUsers = [
         ...new Set([...receivers, ...senders].map((id) => id.toString())),
      ];
      return res.status(200).json(chatUsers);
   } catch (err) {
      next(err);
   }
};
// Send a new message
const sendMessage = async (req, res, next) => {
   const OrgId = req?.user?.Org;
   const CandidateId = req?.user?.candidate;

   try {
      const { receiverId, message, onModel } = req.body;

      const newMessage = new Message({
         sender: req?.user?.Isorg ? OrgId : CandidateId,
         receiver: receiverId,
         onModel,
         message,
      });

      await newMessage.save();

      return res.status(200).json(newMessage);
   } catch (err) {
      next(err);
   }
};

const DeleteMessage = async (req, res, next) => {
   const { MessageIds } = req.body;

   try {
      const participantId = getCurrentParticipantId(req.user);
      if (Array.isArray(MessageIds) && MessageIds.length > 0 && participantId) {
         await Message.deleteMany({
            _id: { $in: MessageIds },
            $or: [{ sender: participantId }, { receiver: participantId }],
         });
         return res
            .status(200)
            .json({ message: 'message delete successfully' });
      } else {
         return res.status(400).json({ message: 'Can not delete message' });
      }
   } catch (err) {
      next(err);
   }
};

export { getMessages, sendMessage, DeleteMessage, GetChatuser };

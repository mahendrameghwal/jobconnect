const APIKEY = process.env.SECERET_API_KEY;

const GetAPIKEY = async (req, res) => {
   try {
      return res.status(200).json({ available: Boolean(APIKEY) });
   } catch (error) {
      return res
         .status(500)
         .json({ message: 'Unable to check API key status' });
   }
};

export default GetAPIKEY;

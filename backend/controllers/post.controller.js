import cloudinary from "../lib/cloudinary.js";
import Post from "../models/post.model.js";
import Notification from "../models/notification.model.js";

export const getFeedPosts = async (req, res) => {
	try {
		const posts = await Post.find({ author: { $in: [...req.user.connections, req.user._id] } })
			.populate("author", "name username profilePicture headline")
			.populate("comments.user", "name profilePicture")
			.sort({ createdAt: -1 });

		return res.status(200).json(posts);
	} catch (error) {
		console.error("Error in getFeedPosts controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};

export const createPost = async (req, res) => {
	try {
		const { content, image } = req.body;

		if (!content && !image) {
			return res.status(400).json({ message: "Content or image is required" });
		}

		const newPostData = { author: req.user._id, content };

		if (image) {
			const imgResult = await cloudinary.uploader.upload(image);
			newPostData.image = imgResult.secure_url;
		}

		const newPost = new Post(newPostData);
		await newPost.save();

		return res.status(201).json(newPost);
	} catch (error) {
		console.error("Error in createPost controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};

export const deletePost = async (req, res) => {
	try {
		const { id: postId } = req.params;
		const userId = req.user._id;

		const post = await Post.findById(postId);
		if (!post) {
			return res.status(404).json({ message: "Post not found" });
		}

		if (post.author.toString() !== userId.toString()) {
			return res.status(403).json({ message: "You are not authorized to delete this post" });
		}

		if (post.image) {
			const imageId = post.image.split("/").pop().split(".")[0];
			await cloudinary.uploader.destroy(imageId);
		}

		await Post.findByIdAndDelete(postId);

		return res.status(200).json({ message: "Post deleted successfully" });
	} catch (error) {
		console.error("Error in deletePost controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};

export const getPostById = async (req, res) => {
	try {
		const { id: postId } = req.params;
		const post = await Post.findById(postId)
			.populate("author", "name username profilePicture headline")
			.populate("comments.user", "name profilePicture username headline");

		if (!post) {
			return res.status(404).json({ message: "Post not found" });
		}

		return res.status(200).json(post);
	} catch (error) {
		console.error("Error in getPostById controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};

export const createComment = async (req, res) => {
	try {
		const { id: postId } = req.params;
		const { content } = req.body;

		if (!content) {
			return res.status(400).json({ message: "Comment content is required" });
		}

		const post = await Post.findByIdAndUpdate(
			postId,
			{ $push: { comments: { user: req.user._id, content } } },
			{ new: true }
		).populate("author", "name username headline profilePicture");

		if (!post) {
			return res.status(404).json({ message: "Post not found" });
		}

		if (post.author._id.toString() !== req.user._id.toString()) {
			const newNotification = new Notification({
				recipient: post.author._id,
				type: "comment",
				relatedUser: req.user._id,
				relatedPost: postId,
			});
			await newNotification.save();
		}

		return res.status(200).json(post);
	} catch (error) {
		console.error("Error in createComment controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};

export const likePost = async (req, res) => {
	try {
		const { id: postId } = req.params;
		const userId = req.user._id;

		const post = await Post.findById(postId);
		if (!post) {
			return res.status(404).json({ message: "Post not found" });
		}

		const isLiked = post.likes.includes(userId);
		post.likes = isLiked
			? post.likes.filter((id) => id.toString() !== userId.toString())
			: [...post.likes, userId];

		if (!isLiked && post.author.toString() !== userId.toString()) {
			const newNotification = new Notification({
				recipient: post.author,
				type: "like",
				relatedUser: userId,
				relatedPost: postId,
			});
			await newNotification.save();
		}

		await post.save();

		return res.status(200).json(post);
	} catch (error) {
		console.error("Error in likePost controller:", error.message);
		return res.status(500).json({ message: "Server error" });
	}
};
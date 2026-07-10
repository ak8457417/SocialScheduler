import React, {useEffect, useState} from "react";
import {PLATFORMS} from "../assets/assets.tsx";
import {ArrowRight, CalendarDaysIcon, CalendarIcon, ClockIcon, SendIcon, XIcon} from "lucide-react";
import api from "../api/axios.ts";
import toast from "react-hot-toast";

const Scheduler = () => {

    const [posts, setPosts] = useState<any[]>([]);
    const [content, setContent] = useState("");
    const [scheduledDate, setScheduledDate] = useState("");
    const [scheduledTime, setScheduledTime] = useState("");
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchPosts = async () => {
      try {
          const {data} = await api.get("/api/post")
          setPosts(data)
      } catch (error: any) {
          toast.error(error?.response?.data?.message || error?.message);
      }
    }

    useEffect(() => {
        (async () => await fetchPosts())();
        const interval = setInterval(async () => await fetchPosts(), 10000);
        return () => clearInterval(interval);
    }, [])

    const scheduled = posts.filter((p) => p.status === "scheduled")
    const published = posts.filter((p) => p.status === "published")

    const togglePlatform = (id: string) => {
      setSelectedPlatforms((prev) => (prev.includes(id)) ? prev.filter((p) => p !== id) : [...prev, id]);
    }

    const handleSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedPlatforms.length === 0) {
            toast.error("Select at least one platform");
            return;
        }

        if (!scheduledDate || !scheduledTime) {
            toast.error("Schedule date and time");
            return;
        }

        if (selectedPlatforms.includes("instagram") && !mediaFile) {
            toast.error("Instagram requires an image or video");
            return;
        }

        const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

        const formData = new FormData();
        formData.append("content", content);
        formData.append("scheduledFor", scheduledFor);
        formData.append("status", "scheduled");
        formData.append("platforms", JSON.stringify(selectedPlatforms));

        setLoading(true);
        try {
            await api.post("/api/post", formData, {headers: {
                "Content-Type": "multipart/form-data",
                }})
            toast.success("Post scheduled");
            setContent("");
            setScheduledDate("");
            setScheduledTime("");
            setSelectedPlatforms([]);
            setMediaFile(null);
            fetchPosts();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error?.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={"flex flex-col lg:flex-row gap-6 h-full"}>
            {/*compose panel*/}
            <div className={"w-full lg:w-[460px] shrink-0"}>
                <div className={"bg-white rounded-2xl border border-slate-200 p-6"}>
                    <div className={"flex items-center gap-2 mb-6"}>
                        <h2 className={"text-lg text-slate-700"}>Compose Post</h2>
                    </div>

                    <form className={"space-y-5"} onSubmit={handleSchedule}>
                        {/*platforms*/}
                        <div>
                            <label className={"block text-xs text-slate-500 uppercase mb-2"}>Platforms</label>
                            <div className={"flex flex-wrap gap-3"}>
                                {PLATFORMS.map((p) => {
                                    const active = selectedPlatforms.includes(p.id)
                                    return (
                                        <button key={p.id} type={"button"} onClick={() => togglePlatform(p.id)}
                                                className={`flex items-center gap-1.5 p-3 rounded-md border transition-all duration-150 ${active ? "bg-red-50 border-red-300 text-red-500 scale-103" : "border-slate-200 text-slate-500 hover:border-slate-300"}`}
                                        >
                                            <p.icon className={"size-4.5"} />
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/*content*/}
                        <div>
                            <label className={"block text-xs text-slate-500 uppercase mb-2"}>Content</label>
                            <textarea required rows={5} placeholder={"What do you want to share today?"} value={content} onChange={(e) => setContent(e.target.value)}
                                      className={"w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm placeholder-slate-400 outline-none resize-none"}
                            />
                            <div className={`text-right text-xs mt-1 font-medium ${content.length > 270 ? "text-red-500" : "text-slate-400"}`}>
                                {content.length}/280
                            </div>
                        </div>

                        {/*media upload*/}
                        <div>
                            <label className={"block text-xs text-slate-500 uppercase mb-2"}>Media (optional)</label>
                            {mediaFile ? (
                                <div className={"relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50"}>
                                    {mediaFile.type.startsWith("image/") ? <img src={URL.createObjectURL(mediaFile)} alt={"preview"} className={"w-full h-49 object-cover"} /> : <video src={URL.createObjectURL(mediaFile)} className={"w-full h-49 object-cover"} controls /> }
                                    <button type={"button"} onClick={() => setMediaFile(null)}
                                            className={"absolute top-2 right-2 size-7 bg-slate-900/60 hover:bg-skate-900/80 text-white rounded-full flex items-center justify-center transition-colors"}
                                    >
                                        <XIcon className={"size-3.5"} />
                                    </button>
                                </div>
                            ) : (
                                <label className={"flex items-center justify-center gap-2 p-5 py-10 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-red-300 hover:bg-red-50/30 transition-all group"}>
                                    <span className={"text-sm text-slate-500 group-hover:text-red-600 transition-colors"}>
                                        Click to upload image or video
                                    </span>
                                    <input type={"file"} accept={"image/*,video/*"} className={"hidden"}
                                           onChange={(e) => e.target.files?.[0] && setMediaFile(e.target.files[0])}
                                    />
                                </label>
                            )}
                        </div>

                        {/*date and time*/}
                        <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
                            <div>
                                <label className={"block text-xs text-slate-500 uppercase mb-2"}>Date</label>
                                <div className={"relative"}>
                                    <CalendarIcon className={"size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"} />
                                    <input type={"date"} required={true} value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)}
                                           className={"w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm outline-none"}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={"block text-xs text-slate-500 uppercase mb-2"}>Time</label>
                                <div className={"relative"}>
                                    <ClockIcon className={"size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"} />
                                    <input type={"time"} required={true} value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)}
                                           className={"w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm outline-none"}
                                    />
                                </div>
                            </div>
                        </div>

                        {/*submit*/}
                        <button type={"submit"} disabled={loading} className={"w-full flex items-center justify-center gap-2 py-3.5 bg-red-500 hover:bg-red-600 transition-all text-white rounded-lg"}>
                            {loading ? (
                                <>
                                    <div className={"size-4 border-2 border-white border-t-transparent rounded-full animate-spin"} />
                                    Scheduling...
                                </>
                            ) : (
                                <>
                                    Schedule Post
                                    <ArrowRight className={"size-4"} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>

            {/*queue panel*/}
            <div className={"flex-1 flex flex-col gap-6 min-w-0"}>
                {/*upcoming*/}
                <div className={"bg-white rounded-xl border border-slate-200 overflow-hidden"}>
                    <div className={"flex items-center gap-2.5 px-5 py-4 border-b border-slate-200"}>
                        <CalendarDaysIcon className={"size-4 text-zinc-500"} />
                        <h3 className={"text-slate-900 text-sm"}>Upcoming</h3>
                        <span className={"ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full"}>{scheduled.length}</span>
                    </div>
                    <div className={"max-h-72 overflow-y-auto divide-y divide-slate-50"}>
                        {scheduled.length === 0 ? (
                            <div className={"py-10 text-center text-slate-400 text-sm"}>No posts scheduled yet</div>
                        ) : (
                            scheduled.map((post) => (
                                <div key={post._id} className={"px-5 py-4 hover:bg-slate-50/60 transition-colors"}>
                                    <div className={"flex items-center justify-between mb-2"}>
                                        <div className={"flex gap-1.5 items-center"}>
                                            {post.platforms.map((pl: string) => {
                                                const meta = PLATFORMS.find((p) => p.id === pl);
                                                return meta ? <meta.icon key={pl} className={"size-3.5 text-slate-400"}/> : null;
                                            })}
                                        </div>
                                        <div className={"flex items-center gap-2"}>
                                            {post.mediaType && <span className={"text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize"}>{post.mediaType}</span>}

                                            <span className={"text-xs text-slate-400"}>{new Date(post.scheduledFor).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <p className={"text-sm text-slate-500 line-clamp-2 max-w-md"}>{post.content}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/*published*/}
                <div className={"bg-white rounded-xl border border-slate-200 overflow-hidden"}>
                    <div className={"flex items-center gap-2.5 px-5 py-4 border-b border-slate-200"}>
                        <SendIcon className={"size-4 text-zinc-500"} />
                        <h3 className={"text-slate-900 text-sm"}>Published</h3>
                        <span className={"ml-auto text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full"}>{published.length}</span>
                    </div>
                    <div className={"max-h-72 overflow-y-auto divide-y divide-slate-50"}>
                        {published.length === 0 ? (
                            <div className={"py-10 text-center text-slate-400 text-sm"}>No published posts yet</div>
                        ) : (
                            published.map((post) => (
                                <div key={post._id} className={"px-5 py-4 hover:bg-slate-50/60 transition-colors"}>
                                    <div className={"flex items-center justify-between mb-2"}>
                                        <div className={"flex gap-1.5 items-center"}>
                                            {post.platforms.map((pl: string) => {
                                                const meta = PLATFORMS.find((p) => p.id === pl);
                                                return meta ? <meta.icon key={pl} className={"size-3.5 text-slate-400"}/> : null;
                                            })}
                                        </div>
                                        <div className={"flex items-center gap-2"}>
                                            {post.mediaType && <span className={"text-xs bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded-md font-semibold capitalize"}>{post.mediaType}</span>}

                                            <span className={"text-xs text-slate-400"}>{new Date(post.updatedAt).toLocaleString()}</span>
                                            <span className={"text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full"}>Published</span>
                                        </div>
                                    </div>
                                    <p className={"text-sm text-slate-500 line-clamp-2 max-w-4/5"}>{post.content}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Scheduler;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { 
  ArrowLeftIcon,
  ArrowRightIcon,
  Cog6ToothIcon,
  BookmarkIcon,
  HomeIcon,
  PlusIcon,
  MinusIcon
} from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import axios from 'axios';

const ChapterReaderPage = () => {
  const { novelId, chapterId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { 
    fontSize, 
    lineHeight, 
    increaseFontSize, 
    decreaseFontSize, 
    increaseLineHeight, 
    decreaseLineHeight 
  } = useTheme();

  const [novel, setNovel] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 獲取小說資訊
        const novelResponse = await axios.get(`/api/novels/${novelId}`);
        setNovel(novelResponse.data);

        // 獲取章節內容
        const chapterResponse = await axios.get(`/api/chapters/${chapterId}`);
        setChapter(chapterResponse.data);

        // 獲取所有章節列表
        const chaptersResponse = await axios.get(`/api/novels/${novelId}/chapters`);
        setChapters(chaptersResponse.data);

        // 如果用戶已登入，檢查書籤狀態
        if (isAuthenticated) {
          try {
            const bookmarksResponse = await axios.get('/api/users/me/bookmarks');
            const bookmarked = bookmarksResponse.data.some(
              bookmark => bookmark.chapter_id === chapterId
            );
            setIsBookmarked(bookmarked);
          } catch (error) {
            console.error('Failed to fetch bookmarks:', error);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [novelId, chapterId, isAuthenticated]);

  // 自動保存閱讀進度
  useEffect(() => {
    if (!isAuthenticated || !chapter) return;

    const saveProgress = async () => {
      try {
        await axios.post('/api/users/me/progress', {
          novel_id: novelId,
          current_chapter_id: chapterId,
          read_percentage: readingProgress
        });
      } catch (error) {
        console.error('Failed to save progress:', error);
      }
    };

    const timer = setTimeout(saveProgress, 2000); // 2秒後保存
    return () => clearTimeout(timer);
  }, [isAuthenticated, novelId, chapterId, readingProgress]);

  // 監聽滾動以更新閱讀進度
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      setReadingProgress(Math.min(Math.max(scrollPercent, 0), 100));
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getCurrentChapterIndex = () => {
    return chapters.findIndex(ch => ch.id === chapterId);
  };

  const getPreviousChapter = () => {
    const currentIndex = getCurrentChapterIndex();
    return currentIndex > 0 ? chapters[currentIndex - 1] : null;
  };

  const getNextChapter = () => {
    const currentIndex = getCurrentChapterIndex();
    return currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;
  };

  const toggleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      if (isBookmarked) {
        // 移除書籤
        const bookmarksResponse = await axios.get('/api/users/me/bookmarks');
        const bookmark = bookmarksResponse.data.find(
          b => b.chapter_id === chapterId
        );
        if (bookmark) {
          await axios.delete(`/api/users/me/bookmarks/${bookmark.id}`);
          setIsBookmarked(false);
        }
      } else {
        // 添加書籤
        await axios.post('/api/users/me/bookmarks', {
          chapter_id: chapterId
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
    }
  };

  const formatContent = (content) => {
    return content.split('\n').map((paragraph, index) => {
      if (paragraph.trim() === '') return null;
      
      // 簡單的對話檢測（以「」包圍的文字）
      const isDialogue = paragraph.includes('「') && paragraph.includes('」');
      
      return (
        <p 
          key={index} 
          className={`mb-4 ${isDialogue ? 'dialogue' : 'narration'}`}
        >
          {paragraph}
        </p>
      );
    }).filter(Boolean);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-6"></div>
          <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-4 bg-muted rounded w-full"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!chapter || !novel) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">章節不存在</h1>
          <Button asChild>
            <Link to={`/novels/${novelId}`}>返回小說詳情</Link>
          </Button>
        </div>
      </div>
    );
  }

  const previousChapter = getPreviousChapter();
  const nextChapter = getNextChapter();

  return (
    <div className="min-h-screen bg-background">
      {/* 固定頂部導航 */}
      <div className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/novels/${novelId}`}>
                  <ArrowLeftIcon className="w-4 h-4 mr-2" />
                  返回
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/">
                  <HomeIcon className="w-4 h-4" />
                </Link>
              </Button>
            </div>

            <div className="flex-1 text-center">
              <h1 className="font-medium text-sm truncate">
                {novel.title} - {chapter.title}
              </h1>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleBookmark}
                disabled={!isAuthenticated}
              >
                {isBookmarked ? (
                  <BookmarkSolidIcon className="w-4 h-4 text-primary" />
                ) : (
                  <BookmarkIcon className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Cog6ToothIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* 閱讀進度條 */}
          <div className="mt-2">
            <div className="w-full bg-muted rounded-full h-1">
              <div 
                className="bg-primary h-1 rounded-full transition-all"
                style={{ width: `${readingProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* 設定面板 */}
      {showSettings && (
        <div className="sticky top-16 z-40 bg-card border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">字體大小</label>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={decreaseFontSize}>
                    <MinusIcon className="w-3 h-3" />
                  </Button>
                  <span className="text-sm min-w-[3rem] text-center">{fontSize}px</span>
                  <Button variant="outline" size="sm" onClick={increaseFontSize}>
                    <PlusIcon className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">行距</label>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={decreaseLineHeight}>
                    <MinusIcon className="w-3 h-3" />
                  </Button>
                  <span className="text-sm min-w-[3rem] text-center">{lineHeight.toFixed(1)}</span>
                  <Button variant="outline" size="sm" onClick={increaseLineHeight}>
                    <PlusIcon className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 主要內容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 章節標題 */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-2xl">{chapter.title}</CardTitle>
              <div className="text-sm text-muted-foreground">
                {novel.title} · 第 {getCurrentChapterIndex() + 1} 章
              </div>
            </CardHeader>
          </Card>

          {/* 章節內容 */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="reading-content prose prose-lg max-w-none">
                {formatContent(chapter.content)}
              </div>
            </CardContent>
          </Card>

          {/* 章節導航 */}
          <div className="flex justify-between items-center">
            <div>
              {previousChapter ? (
                <Button variant="outline" asChild>
                  <Link to={`/novels/${novelId}/chapters/${previousChapter.id}`}>
                    <ArrowLeftIcon className="w-4 h-4 mr-2" />
                    上一章：{previousChapter.title}
                  </Link>
                </Button>
              ) : (
                <div></div>
              )}
            </div>

            <div>
              {nextChapter ? (
                <Button asChild>
                  <Link to={`/novels/${novelId}/chapters/${nextChapter.id}`}>
                    下一章：{nextChapter.title}
                    <ArrowRightIcon className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" asChild>
                  <Link to={`/novels/${novelId}`}>
                    返回小說詳情
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChapterReaderPage;

